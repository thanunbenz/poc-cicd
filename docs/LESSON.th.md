# บทเรียน CI/CD (ภาษาไทย)

บทเรียนแบบลงมือทำ เพื่อเรียนรู้ CI/CD ด้วย GitHub Actions

## CI/CD คืออะไร

| คำ | ความหมาย | เป้าหมาย |
|------|---------|------|
| CI (Continuous Integration) | ทุกครั้งที่ push โค้ด จะ build + test อัตโนมัติ | เจอบั๊กเร็ว |
| CD (Continuous Delivery) | ทุก build ที่ผ่าน พร้อม deploy ได้ทันที | พร้อมส่งเสมอ |
| CD (Continuous Deployment) | ทุก build ที่ผ่าน deploy อัตโนมัติ | ไม่มีขั้นตอนทำมือ |

แนวคิดหลัก: ทำให้ทุกอย่างระหว่าง `git push` จนถึง "รันบน production" เป็นอัตโนมัติ

---

## ภาพรวมของ Pipeline

```text
push code -> checkout -> install -> lint -> test -> build -> deploy
             \________________ CI ________________/  \__ CD __/
```

Pipeline คือชุดของขั้นตอน (stage) ถ้าขั้นไหนล้มเหลว pipeline จะหยุดทันที

---

## บทที่ 1: Workflow แรกของคุณ

GitHub Actions จะอ่านไฟล์ YAML จากโฟลเดอร์ `.github/workflows/`

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]   # รันเมื่อไหร่

jobs:
  test:
    runs-on: ubuntu-latest # เครื่องที่ใช้รัน
    steps:
      - uses: actions/checkout@v4   # ดึงโค้ดของเรามา
      - run: echo "Hello CI/CD"     # รันคำสั่ง
```

แนวคิดสำคัญ:

| แนวคิด | คืออะไร |
|---------|-----------|
| `on` | เหตุการณ์ที่ทำให้รัน (push, PR, ตั้งเวลา, รันเอง) |
| `jobs` | หน่วยงานอิสระ รันขนานกันโดยค่าเริ่มต้น |
| `steps` | คำสั่งที่รันเรียงตามลำดับภายใน job |
| `uses` | action สำเร็จรูปจาก marketplace |
| `run` | คำสั่ง shell |

---

## บทที่ 2: Pipeline ทดสอบจริง (ตัวอย่าง Node)

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci          # ติดตั้งแบบสะอาด
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

แนวคิดเดียวกันสำหรับ Rust:

```yaml
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - run: cargo fmt --check
      - run: cargo clippy -- -D warnings
      - run: cargo test
      - run: cargo build --release
```

---

## บทที่ 3: การเรียงลำดับ Job

โดยค่าเริ่มต้น job จะรันขนานกัน ใช้ `needs` เพื่อให้รันต่อกัน

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo "กำลังทดสอบ"

  deploy:
    needs: test            # รันต่อเมื่อ test ผ่านเท่านั้น
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'  # รันเฉพาะบน main
    steps:
      - run: echo "กำลัง deploy"
```

---

## บทที่ 4: Secrets (ข้อมูลลับ)

ห้าม commit รหัสผ่านหรือ token ลงโค้ดเด็ดขาด ให้เก็บไว้ที่
`Settings > Secrets and variables > Actions` แล้วค่อยเรียกใช้:

```yaml
      - run: ./deploy.sh
        env:
          API_KEY: ${{ secrets.API_KEY }}
```

---

## บทที่ 5: Matrix Build

ทดสอบหลายเวอร์ชันพร้อมกันในครั้งเดียว

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [18, 20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
      - run: npm ci && npm test
```

โค้ดนี้จะรัน 3 job ขนานกัน เวอร์ชันละ job

---

## รูปแบบที่ใช้บ่อย

| ต้องการ... | ใช้ |
|-----------|-----|
| รันตามเวลา | `on: schedule: - cron: '0 0 * * *'` |
| รันด้วยมือ | `on: workflow_dispatch` |
| ติดตั้งให้เร็วขึ้น | `cache: npm` หรือ `actions/cache` |
| ส่งต่อไฟล์ผลลัพธ์ | `actions/upload-artifact` + `download-artifact` |
| หยุดการรันที่ซ้ำซ้อน | `concurrency:` เพื่อยกเลิกการรันเก่า |
| ใช้ workflow ซ้ำ | `uses: ./.github/workflows/x.yml` |

---

## การแก้ปัญหา

| ปัญหา | วิธีแก้ |
|---------|-----|
| Workflow ไม่รัน | เช็คว่าไฟล์อยู่ใน `.github/workflows/` และ `on:` ตรงกับเหตุการณ์ |
| "command not found" | เพิ่มขั้นตอน setup (setup-node, setup-python ฯลฯ) |
| Deploy รันทุก branch | เพิ่ม `if: github.ref == 'refs/heads/main'` |
| Secret เป็นค่าว่าง | เช็คว่าชื่อตรงกันเป๊ะ secrets เป็น case-sensitive |
| Pipeline ช้า | เพิ่ม cache, รัน job ที่อิสระต่อกันแบบขนาน |

---

## แบบฝึกหัด

1. สร้าง `.github/workflows/ci.yml` ที่ print "hello" ทุกครั้งที่ push
2. เพิ่ม job ที่รันคำสั่งทดสอบของคุณ
3. เพิ่ม job `deploy` ที่ใช้ `needs: test` และรันเฉพาะบน `main`
4. เพิ่ม matrix เพื่อทดสอบภาษา 2 เวอร์ชัน
5. เพิ่ม secret และสร้างขั้นตอนที่ใช้มัน (ปิดบังค่าไว้)

---

## แบบจำลองความคิด (Mental Model)

- Workflow คือไฟล์ YAML ที่ถูกกระตุ้นด้วยเหตุการณ์
- ภายในมี job (รันขนาน) ที่ประกอบด้วย step (รันเรียงลำดับ)
- CI = รันทดสอบทุกครั้งที่มีการเปลี่ยนแปลง
- CD = deploy อัตโนมัติเมื่อทดสอบผ่าน
- ทำ pipeline ให้เร็ว ล้มเหลวให้ไว และห้าม commit secrets
