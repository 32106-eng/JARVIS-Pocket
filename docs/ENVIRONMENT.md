# ผลตรวจสภาพแวดล้อม (Phase 0)

ตรวจเมื่อ 2026-12-05 ในสภาพแวดล้อมที่ใช้สร้างโปรเจกต์นี้ (ไม่ใช่เครื่องของคุณ)

## เครื่องมือที่มี

| รายการ | ผล |
|---|---|
| ระบบ | Ubuntu 24.04.5, x86_64, 1 CPU, RAM 3.9 GB, ดิสก์ว่างราว 10 GB |
| Java | OpenJDK 21.0.13 แบบ JRE (ไม่มี `javac`), `JAVA_HOME` ตั้งไว้แล้ว |
| Gradle, Kotlin | ไม่มี |
| Android SDK, `adb`, emulator | ไม่มี และไม่มี `/dev/kvm` (รัน emulator ไม่ได้) |
| Node / npm / Python / git | 22.23.5 / 10.9.9 / 3.12.3 / 2.43.0 |
| สิทธิ์ | root (ไม่มี sudo) |
| ตัวแปรลับ | `NVIDIA_API_KEY` ไม่ได้ตั้งไว้ |

## การเข้าถึงเครือข่าย

| โดเมน | ใช้ทำอะไร | ผล |
|---|---|---|
| `dl.google.com`, `maven.google.com` | Android SDK, Google Maven (AGP, AndroidX, Compose) | ถูกบล็อก (DNS ไม่ resolve) |
| `repo.maven.apache.org`, `repo1.maven.org` | Maven Central (coroutines, Retrofit, OkHttp ฯลฯ) | ถูกบล็อก |
| `plugins.gradle.org` | Gradle plugin portal (Kotlin, KSP) | ถูกบล็อก |
| `services.gradle.org`, `downloads.gradle.org` | ตัว Gradle distribution | ถูกบล็อก |
| `integrate.api.nvidia.com` | NVIDIA NIM | ถูกบล็อก |
| `github.com`, `raw.githubusercontent.com`, `registry.npmjs.org`, `pypi.org`, `archive.ubuntu.com` | แหล่งอื่น | ใช้ได้ |

## ผลที่ตามมา

- build Android (Gradle sync, compile, unit test, APK) ในสภาพแวดล้อมนี้ไม่ได้ จึงยังไม่มีผลทดสอบฝั่ง Android และยังไม่มี APK
- ฝั่ง backend (Node + npm) ทำงานและทดสอบได้ปกติ
- เรียก NVIDIA API จริงไม่ได้ จึงต้องทดสอบ Phase 3 กับ mock upstream และมี live smoke test แยกที่รันเมื่อมี key เท่านั้น

## ทางเลือกเพื่อให้ได้ผล build จริง

| ทาง | ทำอย่างไร | ข้อดี / ข้อเสีย |
|---|---|---|
| A. เปิดโดเมนในแซนด์บ็อกซ์ | เพิ่ม `dl.google.com`, `maven.google.com`, `repo.maven.apache.org`, `repo1.maven.org`, `plugins.gradle.org`, `services.gradle.org`, `downloads.gradle.org` (และ `integrate.api.nvidia.com` ถ้าจะลองเรียกจริง) ใน network settings แล้วติดตั้ง Android SDK ผ่าน command-line tools | ผม build และทดสอบเองได้ทุก Phase; ต้องตั้งค่า SDK เพิ่ม และเครื่องมีแค่ 1 CPU / 3.9 GB จึงช้า |
| B. GitHub Actions | push โฟลเดอร์นี้ขึ้น GitHub; workflow ใน `.github/workflows/` รัน unit test, build debug APK, ตรวจว่า APK เป็นของจริง, ติดตั้งและเปิดบน emulator แล้วอัปโหลดผลให้ | ไม่ต้องติดตั้งอะไร; ผมแก้จาก log ที่คุณส่งกลับมา |
| C. Android Studio บนเครื่องคุณ | เปิดโฟลเดอร์ `android/` แล้ว Sync + Run | เห็นผลบนเครื่องจริง; ต้องส่ง log กลับมาเมื่อมี error |

ถ้าเลือก B และ CI ฟ้อง `Failed to install the following SDK components` ให้เพิ่มขั้นตอน `sdkmanager` ใน workflow ด้วยชื่อแพ็กเกจตามที่ error ระบุ

## สิ่งที่ต้องมีเมื่อ build

- JDK 17 ขึ้นไป (CI ใช้ 21)
- Android SDK Platform 37 และ Build-Tools 36.0.0 (AGP ติดตั้งให้เองได้ถ้า accept license แล้ว)
- Android Studio รุ่นล่าสุดที่รองรับ AGP 9.3 (ถ้าใช้ Studio)
- Node.js 22 ขึ้นไป สำหรับ backend

## Gradle wrapper

`gradlew`, `gradlew.bat` และ `gradle-wrapper.jar` ดึงมาจาก repo ทางการ `gradle/gradle` tag `v9.5.0`
(sha256 ของ jar: `497c8c2a7e5031f6aa847f88104aa80a93532ec32ee17bdb8d1d2f67a194a9c7`; ยังเทียบกับตาราง checksum ทางการไม่ได้เพราะเข้าถึงเว็บ Gradle ไม่ได้)
ตัว Gradle 9.5.0 จะถูกโหลดจาก `services.gradle.org` ตอนรัน `./gradlew` ครั้งแรก; `setup-gradle` ใน CI ตรวจ wrapper jar ให้อัตโนมัติ
