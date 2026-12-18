plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val appVersionCodeOverride = (project.findProperty("appVersionCode") as String?)?.toIntOrNull()
val appVersionNameOverride = (project.findProperty("appVersionName") as String?)?.takeIf { it.isNotBlank() }

android {
    namespace = "com.tatkal.auto"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.tatkal.auto"
        minSdk = 26
        targetSdk = 34
        versionCode = appVersionCodeOverride ?: 1
        versionName = appVersionNameOverride ?: "1.0"
    }

    signingConfigs {
        create("release") {
            val ksPath = System.getenv("KEYSTORE_PATH")
            if (!ksPath.isNullOrBlank()) {
                storeFile = file(ksPath)
                storePassword = System.getenv("STORE_PASSWORD") ?: "android"
                keyAlias = System.getenv("KEY_ALIAS") ?: "upload"
                keyPassword = System.getenv("KEY_PASSWORD") ?: "android"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val ksPath = System.getenv("KEYSTORE_PATH")
            if (!ksPath.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.1")
    implementation("androidx.webkit:webkit:1.12.1")
}
