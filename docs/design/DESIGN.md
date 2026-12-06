# Design: tokens, screen map, แหล่งข้อมูลจริงของแต่ละตัวเลข

รูปอ้างอิงหลัก: [reference.png](reference.png) (บอร์ดของ JARVIS Pocket: Dashboard, Assistant, Memory, Tasks)

## Tokens (อยู่ใน `core/designsystem/theme/`)

| Token | ค่าที่ใช้ | ที่มา | ค่าที่ sample จากรูป |
|---|---|---|---|
| Black (background/surface) | `#0B0F14` | hex ที่พิมพ์บนบอร์ด | `#000910` |
| Graphite (surfaceContainerHigh) | `#1E2933` | hex ที่พิมพ์บนบอร์ด | `#162632` |
| Cyan (primary) | `#00E5FF` | hex ที่พิมพ์บนบอร์ด | `#00E6FD` |
| Steel (outline) | `#5C748C` | sample จาก swatch (hex บนบอร์ดอ่านไม่ออก) | `#5C748C` |
| Online green (tertiary) | `#3DF764` | sample จากข้อความ ONLINE | - |
| Alert red (error) | `#F8677C` | sample จากไอคอนกระดิ่งแดง | - |

ค่า Black และ Graphite ที่ sample ต่างจาก hex ที่พิมพ์ เพราะ swatch ในรูปมีขอบและแสงเรือง จึงใช้ hex ที่พิมพ์เป็นข้อกำหนด

Typography: H1 24sp Bold -> `headlineSmall`, H2 18sp Medium -> `titleMedium`, Body 14sp -> `bodyMedium`, Caption 12sp -> `bodySmall` ฟอนต์ในบอร์ดคือ Roboto + Orbitron (ฝังไฟล์ใน Phase 1) Spacing: กริด 8dp บวกครึ่งก้าว 4dp

การตัดสินใจ: ธีมมืดอย่างเดียว ไม่ใช้ dynamic color เพราะลุค HUD คือเอกลักษณ์ของแอป ไม่ใช้ gradient ฟุ่มเฟือยหรือขอบเรืองสุ่ม ตามที่กำหนดในบรีฟ ไอคอนเป็นเส้นโครงสีฟ้า ใช้เฉพาะไอคอนที่จำเป็นในรูปแบบ vector drawable ใน Phase 1

Contrast (WCAG) ที่ตรวจแล้ว, อัตราส่วนคำนวณด้วย Python ล่วงหน้า และมี unit test ใน `JarvisColorContrastTest` ที่รันบน CI:

| คู่สี | อัตราส่วน | เกณฑ์ |
|---|---|---|
| onSurface บน surface | 16.74 | 4.5 (ข้อความ) |
| onSurfaceVariant บน surface / Graphite | 8.90 / 6.84 | 4.5 |
| onSurface บน surfaceContainerHighest | 11.24 | 4.5 |
| onPrimary บน primary | 12.49 | 4.5 |
| onPrimaryContainer บน primaryContainer | 9.01 | 4.5 |
| onTertiary บน tertiary | 13.44 | 4.5 |
| onError บน error | 6.61 | 4.5 |
| primary / outline / error บน background | 12.49 / 3.96 / 6.61 | 3.0 (ขอบและส่วนประกอบ UI) |

## Screen map (จากบอร์ดอ้างอิง)

Bottom navigation มี 4 ปลายทาง: Home, Memory, Tasks, Settings ส่วน Assistant เป็นหน้าเต็มที่เปิดจาก Home (ปุ่มลัด Assistant และปุ่ม mic) และ System Diagnostics เปิดจาก Settings ซึ่งสองหน้านี้ (Settings, Diagnostics) ไม่มีในบอร์ด จึงออกแบบใน Phase 1 ด้วย tokens ชุดเดียวกัน

| หน้า | องค์ประกอบในบอร์ด |
|---|---|
| Dashboard | วงแหวน AI Core พร้อมสถานะ, การ์ด Battery / Temp / Storage, การ์ดทักทาย, ปุ่มลัด Assistant / Memory / Tasks / More |
| Assistant | ปุ่มย้อนกลับ, ฟองแชต, ปุ่ม mic กลางพร้อมคลื่นเสียง, ปุ่มสลับเป็นแป้นพิมพ์, ปุ่มยกเลิก |
| Memory Center | ช่องค้นหา, ปุ่มเพิ่ม, รายการ (ไอคอนหมวด, ชื่อ, วันที่ • หมวด), แถบ Memory Status |
| Task Center | แถบสัปดาห์, รายการงาน (ติ๊ก, เวลา, กระดิ่งเปิด/ปิด/ปิดเสียง), ปุ่ม + |

## ทุกตัวเลขบนหน้าจอต้องมาจากข้อมูลจริง (ห้าม mock ใน production)

ตัวเลขในบอร์ดเป็นข้อมูลตัวอย่าง ในแอปจะมาจากแหล่งต่อไปนี้:

| ตัวเลขในบอร์ด | แหล่งข้อมูลจริง |
|---|---|
| Battery 87% | `ACTION_BATTERY_CHANGED` (BatteryManager) |
| Temp 36°C | อุณหภูมิแบตเตอรี่จาก `EXTRA_TEMPERATURE` (ติดป้ายว่า "แบตเตอรี่" เพื่อไม่ให้เข้าใจผิดว่าเป็นอุณหภูมิเครื่องทั้งหมด) |
| Storage 64% | `StatFs` บนพาร์ทิชัน data |
| AI CORE ONLINE | connectivity จริง + health check ของ proxy; ไม่สำเร็จแสดง OFFLINE |
| Memory Status 124 items • 2.5 MB | จำนวนแถวใน Room + ขนาดไฟล์ฐานข้อมูล |
| รายการ Memory / Task, ข้อความแชต | Room เท่านั้น; ว่างก็แสดงสถานะว่าง (empty state) ไม่ใส่ตัวอย่างปลอม |
