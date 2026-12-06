# JARVIS Pocket

ผู้ช่วย AI ส่วนตัวบน Android (Kotlin + Jetpack Compose) แบบ offline-first ที่เรียก NVIDIA NIM ผ่าน backend proxy ของเราเอง — **ไม่มี API key อยู่ใน APK**

## สถานะ

| Phase | เนื้อหา | สถานะ |
|---|---|---|
| 0 | ตรวจสภาพแวดล้อม + โครงสร้างโปรเจกต์ | เสร็จ, ยืนยันบางส่วน (ดูด้านล่าง) |
| 1 | Foundation + UI | ยังไม่เริ่ม |
| 2 | Local DB (Room) + Offline | ยังไม่เริ่ม |
| 3 | NVIDIA backend proxy + AI integration | ยังไม่เริ่ม |
| 4 | Voice (SpeechRecognizer + TTS) | ยังไม่เริ่ม |
| 5 | Memory + Intelligence | ยังไม่เริ่ม |
| 6 | Testing + Release APK | ยังไม่เริ่ม |

### Phase 0: อะไรยืนยันแล้ว อะไรยังไม่ยืนยัน

ยืนยันแล้ว (รันจริง):

- Backend: `npm test` ผ่าน 8/8 (config, health, body limit); `npm install` ไม่พบช่องโหว่
- Kotlin และ Gradle KTS ทั้ง 12 ไฟล์ parse ผ่านโดยไม่มี syntax error (ตรวจแค่ syntax ไม่ใช่ type)
- version catalog สอดคล้องกับ build files (alias ครบ ไม่มี version เกิน), XML ทั้ง 4 ไฟล์ well-formed
- สีใน theme ผ่านเกณฑ์ contrast WCAG AA ทุกคู่ที่กำหนด (คำนวณด้วย Python ล่วงหน้า)
- ไม่พบ API key หรือ BuildConfig ในโค้ด Android

ยังไม่ได้ยืนยัน:

- Gradle sync / compile / unit test / `assembleDebug` ฝั่ง Android: สภาพแวดล้อมที่ใช้สร้างโปรเจกต์เข้าถึง Google Maven, Maven Central, Gradle plugin portal และ Android SDK ไม่ได้ ([docs/ENVIRONMENT.md](docs/ENVIRONMENT.md))
- ว่าเวอร์ชันใน `libs.versions.toml` resolve ได้จริง: ตรวจกับเอกสารทางการและ GitHub release notes แล้ว แต่ยังไม่เคย resolve
- GitHub Actions workflows: ยังไม่เคยรัน
- การเรียก NVIDIA API จริง: เข้าถึงโดเมนไม่ได้และไม่มี key

รายละเอียดผลรัน: [docs/reports/phase-0.md](docs/reports/phase-0.md)

ความพยายาม build ล่าสุด: [docs/reports/build-attempt-2026-12-05.md](docs/reports/build-attempt-2026-12-05.md) ผลคือ BUILD NOT RUN (โดเมนที่ต้องใช้ถูกบล็อก)

## โครงสร้าง

```
JARVIS-Pocket/
├── android/              แอป Android (โมดูลเดียว :app, package แยกตาม feature)
│   ├── gradle/libs.versions.toml
│   └── app/src/{main,test}/java/com/jarvis/pocket/
│       ├── core/{designsystem,di}
│       ├── feature/{dashboard,assistant,memory,tasks,settings,diagnostics}
│       └── data/{local,remote,repository,worker}
├── backend/              proxy ระหว่างแอปกับ NVIDIA NIM (Node.js 22 + Fastify)
├── docs/
│   ├── ARCHITECTURE.md   การตัดสินใจด้านสถาปัตยกรรม, ความปลอดภัย, ตารางเวอร์ชัน
│   ├── ENVIRONMENT.md    ผลตรวจสภาพแวดล้อม + ทางเลือกในการ build
│   ├── design/           รูปอ้างอิง + tokens + screen map
│   └── reports/          รายงานผลทดสอบแต่ละ Phase
└── .github/workflows/    CI สำหรับ Android และ backend
```

## Build และทดสอบ

Android (ต้องต่ออินเทอร์เน็ต; Gradle wrapper โหลด Gradle 9.5.0 ให้เอง):

```bash
cd android
./gradlew :app:testDebugUnitTest :app:assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

หรือเปิดโฟลเดอร์ `android/` ใน Android Studio รุ่นล่าสุด หรือ push ขึ้น GitHub แล้วดูผลที่แท็บ Actions (workflow จะอัปโหลด debug APK ให้)

Backend:

```bash
cd backend
npm ci
npm test
cp .env.example .env     # ใส่ NVIDIA_API_KEY เฉพาะบนเครื่อง/เซิร์ฟเวอร์ของคุณ
npm start
```

## Push ขึ้น GitHub และให้ CI สร้าง APK

1. สร้าง repository ว่างบน GitHub (private ก็ได้)
2. แตกไฟล์ zip แล้วรันในโฟลเดอร์ `JARVIS-Pocket`:

```bash
git init -b main
git add .
git commit -m "JARVIS Pocket phase 0"
git remote add origin https://github.com/<ชื่อผู้ใช้>/<ชื่อ-repo>.git
git push -u origin main
```

3. เปิดแท็บ Actions ของ repo ดูรัน **Android CI** ขั้นตอนใน workflow เรียงตามนี้ และหยุดที่ขั้นแรกที่ล้มเหลว:
   `help` (ตรวจ configuration) -> unit tests -> `assembleDebug` -> ตรวจว่า APK เป็นของจริง (ขนาด, `aapt2 dump badging`, มีคลาสของเราใน dex) -> อัปโหลด APK -> ติดตั้งและเปิดบน emulator (Android 14) พร้อมเช็กว่าไม่ crash และเห็นชื่อแอปบนหน้าจอ -> lint
4. ผลลัพธ์อยู่ท้ายหน้า run ในหัวข้อ Artifacts: `jarvis-pocket-debug-apk` (ไฟล์ `app-debug.apk`) และ `build-logs-and-reports` (log ทุกขั้น, รายงาน test, logcat/ภาพหน้าจอจาก emulator)
5. ถ้า run ไหนล้ม: ส่งชื่อขั้นที่แดงพร้อมข้อความ error หรือรัน `./scripts/fetch_ci_results.sh` (ต้องมี GitHub CLI และ `gh auth login`) แล้วส่งโฟลเดอร์ `ci-results/` กลับมา

ถ้า push ด้วย token แบบ HTTPS ต้องให้สิทธิ์แก้ไฟล์ใน `.github/workflows/` ด้วย (classic token: scope `workflow`; fine-grained: Workflows read and write)

## หลักความปลอดภัย

- NVIDIA API key อยู่ในตัวแปรสภาพแวดล้อมของ backend เท่านั้น ไม่อยู่ใน source, assets หรือ BuildConfig ของแอป
- แอปยังไม่ขอ permission ใด ๆ ใน Phase 0; แต่ละ Phase เพิ่มเฉพาะที่ฟีเจอร์นั้นต้องใช้
- `.env`, keystore และไฟล์ที่ลงท้าย `.apk` ถูก ignore ใน git; มีเฉพาะ `.env.example`
- ข้อมูลความจำ (Memory) ที่อาจละเอียดอ่อนต้องให้ผู้ใช้ยืนยันก่อนบันทึก (ออกแบบไว้ใน docs/ARCHITECTURE.md, ทำจริงใน Phase 5)
