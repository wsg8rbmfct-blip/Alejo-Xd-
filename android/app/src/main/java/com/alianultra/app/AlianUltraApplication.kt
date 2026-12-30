package com.alianultra.app

import android.app.Application
import com.alianultra.app.data.LocalProfileStore

class AlianUltraApplication : Application() {
    lateinit var profileStore: LocalProfileStore
        private set

    override fun onCreate() {
        super.onCreate()
        profileStore = LocalProfileStore(this)
    }
}
