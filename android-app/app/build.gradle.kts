import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val diagVersionCodeOverride = (project.findProperty("diagVersionCode") as String?)?.toIntOrNull()
val diagVersionNameOverride = (project.findProperty("diagVersionName") as String?)?.takeIf { it.isNotBlank() }
val diagEpochCode = ((System.currentTimeMillis() / 1000L) - 1765000000L).coerceAtLeast(2L).toInt()
val diagStampName = "1.1-${SimpleDateFormat("yyMMdd.HHmmss", Locale.US).format(Date())}-diagnostic"

android {
    namespace = "com.tatkal.auto"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.tatkal.auto"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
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
        create("diagnostic") {
            initWith(getByName("debug"))
            applicationIdSuffix = ".debug"
            matchingFallbacks += "debug"
            isDebuggable = false
            signingConfig = signingConfigs.getByName("debug")
        }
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

androidComponents {
    onVariants(selector().withBuildType("diagnostic")) { variant ->
        val resolvedCode = diagVersionCodeOverride ?: diagEpochCode
        val resolvedName = diagVersionNameOverride ?: diagStampName
        variant.outputs.forEach { output ->
            output.versionCode.set(resolvedCode)
            output.versionName.set(resolvedName)
        }
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.1")
    implementation("androidx.webkit:webkit:1.12.1")
}
