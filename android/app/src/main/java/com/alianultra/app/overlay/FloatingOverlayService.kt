package com.alianultra.app.overlay

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.TextView
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.alianultra.app.AlianUltraApplication
import com.alianultra.app.MainActivity
import com.alianultra.app.R
import com.alianultra.app.model.ReticleConfig
import com.alianultra.app.model.ReticleStyle
import com.alianultra.app.model.clampAxis
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlin.math.abs

class FloatingOverlayService : Service() {

    private lateinit var windowManager: WindowManager
    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    private var bubbleView: View? = null
    private var panelView: View? = null
    private var reticleView: View? = null
    private var expanded = false

    private var currentX = 1.0f
    private var currentY = 1.0f
    private var activeProfileName = "Perfil 1"
    private var currentOpacity = 0.95f
    private var currentReticle = ReticleConfig()

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return
        }

        isRunning = true
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        val notification = buildNotification()
        val fgsType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
        } else {
            0
        }
        ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, fgsType)

        serviceScope.launch {
            val store = (application as AlianUltraApplication).profileStore
            val cfg = store.configFlow.first()
            val active = cfg.profiles.firstOrNull { it.id == cfg.activeProfileId } ?: cfg.profiles.firstOrNull()
            if (active != null) {
                currentX = active.axisX
                currentY = active.axisY
                activeProfileName = active.name
            }
            currentOpacity = cfg.overlayOpacity.coerceIn(0.55f, 1.0f)
            currentReticle = cfg.reticle
            showBubble()
            updateReticleView()
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }
        if (intent?.action == ACTION_REFRESH) {
            serviceScope.launch {
                val store = (application as AlianUltraApplication).profileStore
                val cfg = store.configFlow.first()
                val active = cfg.profiles.firstOrNull { it.id == cfg.activeProfileId } ?: cfg.profiles.firstOrNull()
                if (active != null) {
                    currentX = active.axisX
                    currentY = active.axisY
                    activeProfileName = active.name
                }
                currentOpacity = cfg.overlayOpacity.coerceIn(0.55f, 1.0f)
                currentReticle = cfg.reticle
                if (expanded) {
                    removePanel()
                    showPanel()
                } else {
                    removeBubble()
                    showBubble()
                }
                updateReticleView()
            }
        }
        return START_STICKY
    }

    private fun overlayLayoutType(): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }

    private fun roundedBg(fillHex: String, strokeHex: String, radiusDp: Int): GradientDrawable {
        return GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(radiusDp).toFloat()
            setColor(Color.parseColor(fillHex))
            setStroke(dp(1), Color.parseColor(strokeHex))
        }
    }

    private fun showBubble() {
        if (bubbleView != null) return
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayLayoutType(),
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = dp(12)
            y = dp(140)
        }

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = roundedBg("#EE0B0B0E", "#E11D2E", 24)
            setPadding(dp(14), dp(10), dp(14), dp(10))
            alpha = currentOpacity
        }

        val dot = View(this).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#E11D2E"))
            }
        }
        container.addView(dot, LinearLayout.LayoutParams(dp(8), dp(8)).apply {
            marginEnd = dp(8)
        })

        val label = TextView(this).apply {
            text = "ALIAN  ${"%.2f".format(currentX)} / ${"%.2f".format(currentY)}"
            setTextColor(Color.WHITE)
            textSize = 12f
        }
        container.addView(label)

        var startX = 0
        var startY = 0
        var touchX = 0f
        var touchY = 0f
        var moved = false

        container.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    startX = params.x
                    startY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (event.rawX - touchX).toInt()
                    val dy = (event.rawY - touchY).toInt()
                    if (abs(dx) > 6 || abs(dy) > 6) moved = true
                    params.x = startX + dx
                    params.y = startY + dy
                    try {
                        windowManager.updateViewLayout(container, params)
                    } catch (_: Throwable) {}
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) {
                        expanded = true
                        removeBubble()
                        showPanel()
                    }
                    true
                }
                else -> false
            }
        }

        bubbleView = container
        windowManager.addView(container, params)
    }

    private fun showPanel() {
        if (panelView != null) return
        val params = WindowManager.LayoutParams(
            dp(292),
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayLayoutType(),
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = dp(16)
            y = dp(110)
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = roundedBg("#F209090C", "#33FFFFFF", 18)
            setPadding(dp(14), dp(12), dp(14), dp(14))
            alpha = currentOpacity
        }

        // Draggable header
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 0, 0, dp(10))
        }
        val title = TextView(this).apply {
            text = "ALIAN ULTRA  ·  $activeProfileName"
            setTextColor(Color.WHITE)
            textSize = 13f
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val minimizeBtn = TextView(this).apply {
            text = "—"
            setTextColor(Color.parseColor("#D4D4D8"))
            textSize = 16f
            setPadding(dp(10), dp(2), dp(10), dp(2))
            setOnClickListener {
                expanded = false
                removePanel()
                showBubble()
            }
        }
        val closeBtn = TextView(this).apply {
            text = "✕"
            setTextColor(Color.parseColor("#F4283A"))
            textSize = 14f
            setPadding(dp(8), dp(2), dp(4), dp(2))
            setOnClickListener { stopSelf() }
        }
        header.addView(title)
        header.addView(minimizeBtn)
        header.addView(closeBtn)
        root.addView(header)

        // Axis X
        val xLabel = TextView(this).apply {
            text = "Eje X: ${"%.2f".format(currentX)}"
            setTextColor(Color.parseColor("#E4E4E7"))
            textSize = 12f
        }
        val xSeek = SeekBar(this).apply {
            max = 390
            progress = ((currentX - 0.10f) * 100).toInt().coerceIn(0, 390)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                    currentX = clampAxis(0.10f + progress / 100f)
                    xLabel.text = "Eje X: ${"%.2f".format(currentX)}"
                }
                override fun onStartTrackingTouch(sb: SeekBar?) {}
                override fun onStopTrackingTouch(sb: SeekBar?) {
                    persistAxes()
                }
            })
        }
        root.addView(xLabel)
        root.addView(xSeek, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            bottomMargin = dp(8)
        })

        // Axis Y
        val yLabel = TextView(this).apply {
            text = "Eje Y: ${"%.2f".format(currentY)}"
            setTextColor(Color.parseColor("#F4283A"))
            textSize = 12f
        }
        val ySeek = SeekBar(this).apply {
            max = 390
            progress = ((currentY - 0.10f) * 100).toInt().coerceIn(0, 390)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                    currentY = clampAxis(0.10f + progress / 100f)
                    yLabel.text = "Eje Y: ${"%.2f".format(currentY)}"
                }
                override fun onStartTrackingTouch(sb: SeekBar?) {}
                override fun onStopTrackingTouch(sb: SeekBar?) {
                    persistAxes()
                }
            })
        }
        root.addView(yLabel)
        root.addView(ySeek, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            bottomMargin = dp(10)
        })

        // Footer actions
        val actions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val openAppBtn = TextView(this).apply {
            text = "Volver a la app"
            setTextColor(Color.WHITE)
            textSize = 12f
            gravity = Gravity.CENTER
            background = roundedBg("#E11D2E", "#E11D2E", 10)
            setPadding(dp(12), dp(8), dp(12), dp(8))
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            setOnClickListener {
                val i = Intent(this@FloatingOverlayService, MainActivity::class.java)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                startActivity(i)
            }
        }
        actions.addView(openAppBtn)
        root.addView(actions)

        // Allow dragging from header
        var startX = 0
        var startY = 0
        var touchX = 0f
        var touchY = 0f
        header.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    startX = params.x
                    startY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    params.x = startX + (event.rawX - touchX).toInt()
                    params.y = startY + (event.rawY - touchY).toInt()
                    try {
                        windowManager.updateViewLayout(root, params)
                    } catch (_: Throwable) {}
                    true
                }
                else -> false
            }
        }

        panelView = root
        windowManager.addView(root, params)
    }

    private fun updateReticleView() {
        removeReticle()
        if (!currentReticle.enabled) return
        val sizePx = dp(currentReticle.sizeDp * 2 + 12)
        val params = WindowManager.LayoutParams(
            sizePx,
            sizePx,
            overlayLayoutType(),
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.CENTER
        }

        val view = object : View(this) {
            private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = try {
                    Color.parseColor(currentReticle.colorHex)
                } catch (_: Throwable) {
                    Color.parseColor("#E11D2E")
                }
                strokeWidth = dp(currentReticle.thicknessDp).toFloat()
                style = if (currentReticle.style == ReticleStyle.CIRCLE) Paint.Style.STROKE else Paint.Style.FILL
                alpha = (currentReticle.opacity.coerceIn(0.2f, 1f) * 255).toInt()
            }

            override fun onDraw(canvas: Canvas) {
                super.onDraw(canvas)
                val cx = width / 2f
                val cy = height / 2f
                val arm = dp(currentReticle.sizeDp).toFloat()
                val gap = dp(4).toFloat()
                when (currentReticle.style) {
                    ReticleStyle.DOT -> canvas.drawCircle(cx, cy, dp(currentReticle.thicknessDp + 2).toFloat(), paint)
                    ReticleStyle.CIRCLE -> canvas.drawCircle(cx, cy, arm * 0.8f, paint)
                    ReticleStyle.CROSS -> {
                        canvas.drawLine(cx - arm, cy, cx - gap, cy, paint)
                        canvas.drawLine(cx + gap, cy, cx + arm, cy, paint)
                        canvas.drawLine(cx, cy - arm, cx, cy - gap, paint)
                        canvas.drawLine(cx, cy + gap, cx, cy + arm, paint)
                    }
                    ReticleStyle.T_SHAPE -> {
                        canvas.drawLine(cx - arm, cy, cx - gap, cy, paint)
                        canvas.drawLine(cx + gap, cy, cx + arm, cy, paint)
                        canvas.drawLine(cx, cy + gap, cx, cy + arm, paint)
                    }
                }
            }
        }
        reticleView = view
        windowManager.addView(view, params)
    }

    private fun persistAxes() {
        serviceScope.launch {
            val store = (application as AlianUltraApplication).profileStore
            val cfg = store.configFlow.first()
            val updatedProfiles = cfg.profiles.map { p ->
                if (p.id == cfg.activeProfileId) p.copy(axisX = currentX, axisY = currentY) else p
            }
            store.saveConfig(cfg.copy(profiles = updatedProfiles))
        }
    }

    private fun removeBubble() {
        bubbleView?.let {
            try { windowManager.removeView(it) } catch (_: Throwable) {}
        }
        bubbleView = null
    }

    private fun removePanel() {
        panelView?.let {
            try { windowManager.removeView(it) } catch (_: Throwable) {}
        }
        panelView = null
    }

    private fun removeReticle() {
        reticleView?.let {
            try { windowManager.removeView(it) } catch (_: Throwable) {}
        }
        reticleView = null
    }

    private fun buildNotification(): Notification {
        val channelId = "alian_ultra_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                getString(R.string.overlay_channel_name),
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE
        )
        val stopIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, FloatingOverlayService::class.java).apply { action = ACTION_STOP },
            PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_alian_notification)
            .setContentTitle(getString(R.string.overlay_notification_title))
            .setContentText(getString(R.string.overlay_notification_text))
            .setContentIntent(openIntent)
            .addAction(0, "Detener", stopIntent)
            .setOngoing(true)
            .build()
    }

    override fun onDestroy() {
        removeBubble()
        removePanel()
        removeReticle()
        serviceScope.cancel()
        isRunning = false
        super.onDestroy()
    }

    companion object {
        const val NOTIFICATION_ID = 7001
        const val ACTION_STOP = "com.alianultra.app.STOP_OVERLAY"
        const val ACTION_REFRESH = "com.alianultra.app.REFRESH_OVERLAY"

        @Volatile
        var isRunning: Boolean = false
            private set

        fun start(context: Context): Boolean {
            if (!Settings.canDrawOverlays(context)) return false
            val intent = Intent(context, FloatingOverlayService::class.java)
            ContextCompat.startForegroundService(context, intent)
            return true
        }

        fun refresh(context: Context) {
            if (!isRunning) return
            val intent = Intent(context, FloatingOverlayService::class.java).apply {
                action = ACTION_REFRESH
            }
            context.startService(intent)
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, FloatingOverlayService::class.java))
        }
    }
}
