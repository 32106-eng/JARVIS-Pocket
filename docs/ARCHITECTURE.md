# สถาปัตยกรรมและการตัดสินใจ

## หลักการ

1. Offline-first: Dashboard, Memory, Tasks, Settings, ประวัติแชต และการแจ้งเตือนในเครื่องใช้ได้โดยไม่มีเน็ต
2. ไม่แกล้งทำเป็นมี AI: คำตอบ assistant ต้องมาจาก proxy จริงเท่านั้น ข้อความระบบ (เช่น OFFLINE) เก็บเป็นชนิดแยก ไม่ปนกับข้อความของ assistant
3. ไม่มีความลับในแอป: NVIDIA key อยู่ที่ backend เท่านั้น
4. ทีละขั้นที่ตรวจได้: ไม่ประกาศว่าฟีเจอร์เสร็จถ้ายังไม่ได้ทดสอบ
5. โมดูลเดียวไปก่อน: `:app` โมดูลเดียว แยก package ตาม feature ให้ย้ายเป็นโมดูลได้ทีหลัง (ดู "เมื่อไหร่ควรแยกโมดูล")

## Package และชั้นของโค้ด

```
com.jarvis.pocket
├── core/designsystem/theme   สี, typography, spacing, JarvisTheme
├── core/di                   Hilt modules (dispatchers ฯลฯ)
├── feature/<name>/           dashboard, assistant, memory, tasks, settings, diagnostics
└── data/{local,remote,repository,worker}
```

รูปแบบของแต่ละ feature (UI layer = MVVM + state/effect):

- `UiState` ไม่เปลี่ยนค่าได้ 1 ตัวต่อหน้าจอ เปิดออกเป็น `StateFlow` และแบ่งเป็น 4 กลุ่ม: ข้อมูลที่ผู้ใช้กรอก, ค่าที่คำนวณ (เป็น getter ไม่ใช่ constructor param), ค่าที่อ่านมาจาก repository, สถานะชั่วคราวของ UI
- เหตุการณ์ครั้งเดียว (นำทาง, snackbar, TTS เริ่ม) ส่งผ่าน `Channel(BUFFERED).receiveAsFlow()` ไม่ใช้ `SharedFlow`
- composable เก็บ state ด้วย `collectAsStateWithLifecycle()`; content composable รับ `UiState` กับ callback เท่านั้น ไม่รู้จัก ViewModel
- Dispatcher ฉีดผ่าน Hilt (`@IoDispatcher`, `@DefaultDispatcher`) เพื่อให้เทสต์สลับเป็น `TestDispatcher` ได้

Data layer:

- Repository เป็นขอบเขตของ error: แปลง exception (IOException, HTTP error, DB error) เป็น type ของโดเมน (sealed `DataError`) ก่อนออกจาก data layer; UI state ต้องมี loading / success / error ชัดเจน
- JSON ใช้ `kotlinx.serialization`; เครือข่ายใช้ Retrofit + OkHttp; ฐานข้อมูลใช้ Room; ค่าตั้งใช้ DataStore

### เมื่อไหร่ควรแยกโมดูล

แยกเมื่อมีเหตุจริง เช่น build ช้าเพราะโมดูลเดียวใหญ่ หรือต้องบังคับ visibility ระหว่างส่วนต่าง ๆ ตอนนั้นให้ใช้รูปแบบ `:core:model` (ไม่พึ่ง Android), `:core:*`, `:feature:*` (feature ไม่เรียกกันเอง) และเริ่มใช้ convention plugins ใน `build-logic/` ตอนมีโมดูลที่สอง ตอนนี้โมดูลเดียวจึงยังไม่ใช้ convention plugin (เพิ่มความซับซ้อนที่ยังตรวจไม่ได้ โดยยังไม่ได้ประโยชน์)

## ออกแบบการทำงานแบบ offline (Phase 2)

- ข้อความของผู้ใช้เก็บลง Room ก่อนส่งเสมอ สถานะ `PENDING -> SENDING -> SENT | FAILED`
- `WorkManager` worker ส่งข้อความที่ค้าง มี constraint ต้องต่อเน็ต และ backoff แบบ exponential; ปุ่ม retry ในแอปเรียก worker ตัวเดียวกัน
- ข้อความ assistant บันทึกก็ต่อเมื่อได้รับจาก proxy จริง (เก็บ `source = REMOTE`) ส่วนข้อความระบบอย่าง "OFFLINE" เก็บเป็นชนิด `SYSTEM_NOTICE`
- สถานะ ONLINE/OFFLINE บน Dashboard มาจาก connectivity จริง + health check ของ proxy ไม่ใช่ค่าคงที่

## ออกแบบ proxy และการยืนยันตัวตน (Phase 3, ข้อเสนอรอยืนยัน)

ปัญหา: ความลับใด ๆ ที่ฝังใน APK ถูกแกะออกได้ ดังนั้นแอปต้องไม่ถือความลับที่ใช้ร่วมกันทุกเครื่อง

ข้อเสนอ: pairing token ต่อเครื่อง
1. เจ้าของรันคำสั่งบนเซิร์ฟเวอร์เพื่อสร้าง token สุ่ม 256 บิต ได้ครั้งเดียว
2. เซิร์ฟเวอร์เก็บเฉพาะ hash (SHA-256), ป้ายชื่อเครื่อง, วันที่สร้าง และสถานะถูกเพิกถอน
3. ผู้ใช้ใส่ token ใน Settings ของแอป แอปเก็บด้วย Android Keystore (ไม่เก็บเป็น plain text) แล้วส่งเป็น `Authorization: Bearer`
4. ยกเลิกเครื่องที่หายด้วยการลบ hash; rate limit แยกต่อ token และต่อ IP; จำกัดงบ token ต่อวันกันโควต้า NVIDIA หมด

ทางเลือกที่ไม่เลือก: Supabase/Firebase Auth (JWT) ตั้งค่ามากกว่าและเหมาะกับหลายผู้ใช้; Play Integrity ใช้ไม่ได้กับ APK ที่ติดตั้งเอง มีขอบเขตให้ผู้ใช้เปลี่ยนไปใช้ JWT ทีหลังโดยไม่แก้โครง

มาตรการอื่นใน proxy: จำกัดขนาด body (64 KiB ทำแล้ว), จำกัดรุ่นโมเดลด้วย allowlist, ครอบ `max_tokens`, timeout ต่อ request, ไม่บันทึกเนื้อหาข้อความผู้ใช้ใน log, ซ่อน header `authorization` ใน log (ตั้งไว้แล้วใน `server.js`)

## Memory ที่ละเอียดอ่อน (Phase 5)

- ความจำที่ AI เสนอให้บันทึกต้องผ่านขั้นตอนให้ผู้ใช้ยืนยันก่อน ไม่บันทึกเงียบ ๆ
- ตัวตรวจข้อมูลละเอียดอ่อน (เลขบัตรประชาชน 13 หลักพร้อม checksum, เลขบัตรเครดิตพร้อม Luhn, เบอร์โทร, คำว่ารหัสผ่าน/PIN) เป็น Kotlin ล้วน เทสต์ได้โดยไม่ต้องมี Android
- `allowBackup=false` ตอนนี้ เพื่อไม่ให้ฐานข้อมูลความจำถูกสำรองขึ้นคลาวด์แบบไม่เข้ารหัส; ทบทวนอีกครั้งใน Phase 5

## เวอร์ชัน

ตรวจเมื่อ 2026-12-05 จากแหล่งทางการ ยัง **ไม่เคย resolve จริง** (เข้าถึง Maven ไม่ได้): การ sync ครั้งแรกคือการทดสอบจริง

| ส่วน | เวอร์ชัน | หลักฐาน |
|---|---|---|
| AGP | 9.3.3 | release notes ของ AGP 9.3: ต้องใช้ Gradle 9.5.0 ขึ้นไป, JDK 17, รองรับ API 37, มีรายการแก้ไขของ 9.3.3 |
| Gradle | 9.5.0 | ค่าต่ำสุด/ค่าเริ่มต้นของ AGP 9.3 |
| Kotlin | 2.4.21 | GitHub tag `JetBrains/kotlin` (ล่าสุดในสาย 2.4; มี tag v2.5.0 แล้วแต่ใหม่เกินไป) |
| KSP | 2.3.15 | release notes: ต้องใช้ Gradle 8.13+ และ KGP 2.2.10+; 2.3.10 แก้ให้ใช้กับ Kotlin 2.4.0 ได้ |
| Hilt / Dagger | 2.61 | release notes: 2.59 เป็นต้นไปต้องใช้ AGP 9 |
| Compose BOM | 2026.11.01 | ตาราง BOM mapping; มี 2026.12.00 แล้วแต่ออกมาเพียงไม่กี่วัน |
| Activity / Core KTX / Lifecycle | 1.13.0 / 1.19.0 / 2.11.0 | หน้า AndroidX versions (stable) |
| Coroutines | 1.10.2 | GitHub tags (มี 1.11.0 แล้ว เลือกตัวที่ผ่านการใช้งานมานานกว่า) |
| compileSdk / targetSdk / minSdk | 37 / 36 / 26 | Android 17 ออกเสถียร 16 มิ.ย. 2026 และ AGP 9.3 รองรับ 37; target 36 = Android 16 ตรงกับเครื่อง S24 Ultra |

ความเสี่ยงสูงสุดของการ build ครั้งแรกคือชุด Hilt 2.61 + Kotlin 2.4.21 + KSP 2.3.15 + AGP 9.3.3 เพราะเอกสารทางการไม่ได้ยืนยันตรง ๆ ว่าใช้ด้วยกันได้ทั้งชุด (Dagger 2.60 ระบุว่าอัปเดตเครื่องมือภายในเป็น Kotlin 2.3.21) ถ้า sync หรือ compile ล้ม ให้เก็บ error แรกที่เกิดจริง ระบุว่าเป็นความไม่เข้ากันของคู่ไหน (ตรวจกับ release notes) แล้วแก้ทีละจุด ห้ามเดาหรือลดเวอร์ชันโดยไม่มีหลักฐาน

ที่ตั้งใจยังไม่ใส่: Room, DataStore, WorkManager, Retrofit/OkHttp, Navigation, `androidx.hilt` (จะเพิ่มใน Phase ที่ใช้ พร้อมตรวจเวอร์ชันและทดสอบ)

## เรื่องที่ต้องตัดสินใจภายหลัง

| เรื่อง | ตัดสินใจเมื่อ | หมายเหตุ |
|---|---|---|
| Room 2.8.4 หรือ Room 3 (`androidx.room3` 3.0.2 ออกแล้ว) | Phase 2 | อ่านคู่มือ migration และ API ก่อนเลือก |
| Navigation 3 หรือ Navigation Compose | Phase 1 | |
| รุ่นโมเดล NVIDIA ที่เป็นค่าเริ่มต้น | Phase 3 | ไม่ hard-code ในแอป; backend ตั้งค่าและ allowlist; ยืนยัน model ID จาก build.nvidia.com |
| วิธียืนยันตัวตนกับ proxy | ต้นทาง Phase 3 | ข้อเสนอด้านบน |
| เสียง STT/TTS ภาษาไทยบนเครื่อง | Phase 4 | ตรวจว่า engine รองรับ `th-TH`; ถ้าไม่รองรับต้องแสดงข้อความและ fallback เป็นพิมพ์ |
| การแจ้งเตือนตรงเวลา (exact alarm) | Phase 2 | ต้องขอสิทธิ์ผู้ใช้; เลือกระหว่าง exact alarm กับ WorkManager |
| ฟอนต์ Orbitron + Roboto | Phase 1 | ฝังไฟล์ฟอนต์ (OFL) เพื่อใช้ offline; ภาษาไทยใช้ฟอนต์ระบบ |
