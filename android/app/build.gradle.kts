import java.util.Properties

plugins {
    id("com.android.application")
}

// Version from Tavla's package.json, so each release gets a higher versionCode (Android installs only upgrades).
val tavlaVersion = Regex("\"version\"\\s*:\\s*\"(\\d+)\\.(\\d+)\\.(\\d+)")
    .find(rootProject.file("../package.json").readText())!!
    .groupValues.drop(1).map { it.toInt() }

// Release signing key: env vars (Docker build / CI) or android/keystore.properties (local).
// Neither set: the release APK is signed with the debug key.
val keystoreProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun signingValue(env: String, prop: String): String? =
    System.getenv(env)?.takeIf { it.isNotEmpty() } ?: keystoreProps.getProperty(prop)
val releaseStoreFile = signingValue("TAVLA_KEYSTORE_FILE", "storeFile")

android {
    namespace = "dev.bztes.tavla"
    compileSdk = 36

    defaultConfig {
        applicationId = "dev.bztes.tavla"
        minSdk = 26
        targetSdk = 36
        versionCode = tavlaVersion[0] * 1_000_000 + tavlaVersion[1] * 1_000 + tavlaVersion[2]
        versionName = tavlaVersion.joinToString(".")
    }

    signingConfigs {
        if (releaseStoreFile != null) {
            create("release") {
                storeFile = rootProject.file(releaseStoreFile)
                storePassword = signingValue("TAVLA_KEYSTORE_PASSWORD", "storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias") ?: "tavla"
                keyPassword = keystoreProps.getProperty("keyPassword") ?: storePassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    buildFeatures {
        buildConfig = true // BuildConfig.VERSION_CODE for the page's update check
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.1")
    implementation("androidx.preference:preference:1.2.1")
    implementation("com.google.android.material:material:1.13.0")
}
