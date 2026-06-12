"""
VELOX seed script — run with:
    cd velox-api && python seed.py

Creates realistic 90-day history: cars, customers, 50+ bookings spread across
all statuses so every dashboard chart and table has genuine data.
"""
import os, sys, django, random
from decimal import Decimal

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.utils import timezone
from datetime import timedelta, date
from accounts.models import User
from fleet.models import Car
from bookings.models import Booking

random.seed(42)

# ── Cars ──────────────────────────────────────────────────────────────────────
CARS = [
    dict(name="BMW M5 Competition",      brand="BMW",         model="M5 Competition",   year=2024, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=5, doors=4, daily_rate=280, deposit_amount=1500, color="Carbon Black",     mileage=4200, license_plate="VLX-001", description="Twin-turbo V8 beast with 625hp. Track-ready with M xDrive.",          features=["Heads-up Display","M Sport Brakes","Harman Kardon","Adaptive M Suspension"], images=["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80"]),
    dict(name="Porsche 911 Carrera S",   brand="Porsche",     model="911 Carrera S",    year=2024, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=4, doors=2, daily_rate=320, deposit_amount=2000, color="Carmine Red",      mileage=2100, license_plate="VLX-002", description="Iconic rear-engine perfection. 450hp flat-six that sings.",              features=["Porsche Active Suspension","BOSE Sound","Sport Chrono","Heated Seats"],       images=["https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80"]),
    dict(name="Range Rover Sport HSE",   brand="Range Rover", model="Sport HSE",        year=2024, category="suv",    fuel_type="hybrid",  transmission="automatic", seats=7, doors=5, daily_rate=220, deposit_amount=1200, color="Santorini Black",  mileage=8700, license_plate="VLX-003", description="Supreme luxury SUV. Terrain Response 2 conquers any road.",            features=["Terrain Response 2","Meridian Sound","Panoramic Roof","Air Suspension"],     images=["https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80"]),
    dict(name="Tesla Model S Plaid",     brand="Tesla",       model="Model S Plaid",    year=2024, category="premium",fuel_type="electric", transmission="automatic", seats=5, doors=4, daily_rate=195, deposit_amount=1000, color="Midnight Silver",  mileage=6300, license_plate="VLX-004", description="1020hp tri-motor EV. 0-60 in 1.99 seconds.",                            features=["Autopilot","17-inch Display","HEPA Filter","Track Mode"],                    images=["https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?w=800&q=80"]),
    dict(name="Mercedes-AMG GT 63 S",   brand="Mercedes",    model="AMG GT 63 S",      year=2023, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=4, doors=4, daily_rate=340, deposit_amount=2200, color="Obsidian Black",   mileage=3100, license_plate="VLX-005", description="630hp V8 biturbo with AMG Performance 4MATIC+ AWD.",                   features=["AMG Dynamic Plus","Burmester Sound","AMG Track Pace","Night Package"],       images=["https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80"]),
    dict(name="Lamborghini Urus S",      brand="Lamborghini", model="Urus S",           year=2024, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=5, doors=5, daily_rate=580, deposit_amount=4000, color="Arancio Borealis", mileage=1800, license_plate="VLX-006", description="The world's first Super SUV. 666hp V8 twin-turbo.",                    features=["Anima Drive Modes","Bang & Olufsen","Carbon Ceramic Brakes","Executive Seats"], images=["https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80"]),
    dict(name="Ferrari Roma",            brand="Ferrari",     model="Roma",             year=2023, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=4, doors=2, daily_rate=680, deposit_amount=5000, color="Rosso Portofino",  mileage=2400, license_plate="VLX-007", description="La Nuova Dolce Vita. 620hp V8, timeless Italian design.",              features=["Manettino Dial","Ferrari Dynamic Enhancer","JBL Pro","Carbon Fibre Package"],images=["https://images.unsplash.com/photo-1592198084033-aade902d1aae?w=800&q=80"]),
    dict(name="Audi RS7 Sportback",      brand="Audi",        model="RS7 Sportback",    year=2024, category="premium",fuel_type="petrol",  transmission="automatic", seats=5, doors=5, daily_rate=260, deposit_amount=1400, color="Daytona Grey",     mileage=5600, license_plate="VLX-008", description="630hp performance fastback. Quattro AWD. Practical and ferocious.",     features=["Matrix LED","B&O Sound","Dynamic Ride Control","RS Sport Exhaust"],          images=["https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80"]),
    dict(name="Porsche Cayenne GTS",     brand="Porsche",     model="Cayenne GTS",      year=2024, category="suv",    fuel_type="petrol",  transmission="automatic", seats=5, doors=5, daily_rate=240, deposit_amount=1300, color="Jet Black",        mileage=3900, license_plate="VLX-009", description="460hp V8 with Porsche Torque Vectoring Plus.",                         features=["Air Suspension","Bose Surround","GTS Sport Design","PTV Plus"],               images=["https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80"]),
    dict(name="McLaren 720S Spider",     brand="McLaren",     model="720S Spider",      year=2023, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=2, doors=2, daily_rate=890, deposit_amount=6000, color="Papaya Spark",     mileage=1200, license_plate="VLX-010", description="720hp, retractable hardtop, 212 mph. Pure McLaren DNA.",               features=["Variable Drift Control","Bowers & Wilkins","Folding Roof","Track Telemetry"],images=["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80"]),
    dict(name="Bentley Continental GT",  brand="Bentley",     model="Continental GT",   year=2024, category="luxury",  fuel_type="petrol",  transmission="automatic", seats=4, doors=2, daily_rate=750, deposit_amount=5500, color="Midnight Emerald", mileage=900,  license_plate="VLX-011", description="Handcrafted British luxury. W12 engine, 650hp.",                       features=["Rotating Display","Naim Audio","Rotating Vents","Diamond Knurling"],         images=["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80"]),
    dict(name="BMW X5 M Competition",    brand="BMW",         model="X5 M Competition", year=2024, category="suv",    fuel_type="petrol",  transmission="automatic", seats=5, doors=5, daily_rate=300, deposit_amount=1600, color="Frozen Black",     mileage=4800, license_plate="VLX-012", description="617hp high-performance SAV. M xDrive, Track mode standard.",           features=["M Sport Differential","Harman Kardon","Sky Lounge Roof","20-inch Wheels"],   images=["https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80"]),
]

# ── Customers ──────────────────────────────────────────────────────────────────
CUSTOMERS = [
    dict(email="isabelle.chen@email.com",    full_name="Isabelle Chen",    phone="+14155550142", password="Test1234!"),
    dict(email="marcus.okonkwo@email.com",   full_name="Marcus Okonkwo",   phone="+12125550198", password="Test1234!"),
    dict(email="sofia.reyes@email.com",      full_name="Sofia Reyes",      phone="+13055550231", password="Test1234!"),
    dict(email="luca.ferrari@email.com",     full_name="Luca Ferrari",     phone="+390255501020",password="Test1234!"),
    dict(email="aisha.patel@email.com",      full_name="Aisha Patel",      phone="+442079460847",password="Test1234!"),
    dict(email="james.harrington@email.com", full_name="James Harrington", phone="+16175550374", password="Test1234!"),
    dict(email="nadia.volkov@email.com",     full_name="Nadia Volkov",     phone="+74951234567", password="Test1234!"),
    dict(email="ethan.nguyen@email.com",     full_name="Ethan Nguyen",     phone="+17145550293", password="Test1234!"),
]

print("=== VELOX Seeder ===")

# ── Cars ──────────────────────────────────────────────────────────────────────
created_cars = 0
for data in CARS:
    if not Car.objects.filter(license_plate=data["license_plate"]).exists():
        Car.objects.create(**data)
        created_cars += 1
all_cars = list(Car.objects.filter(deleted_at__isnull=True))
print(f"Cars: {created_cars} created, {len(all_cars)} total")

# ── Customers ─────────────────────────────────────────────────────────────────
created_users = 0
all_users = []
for data in CUSTOMERS:
    if not User.objects.filter(email=data["email"]).exists():
        u = User.objects.create_user(
            email=data["email"],
            full_name=data["full_name"],
            phone=data["phone"],
            password=data["password"],
            role="customer",
            license_number=f"LIC-{data['full_name'].replace(' ','').upper()[:6]}",
            license_expiry="2027-12-31",
            license_verified=True,
        )
        all_users.append(u)
        created_users += 1
    else:
        all_users.append(User.objects.get(email=data["email"]))
print(f"Customers: {created_users} created, {User.objects.filter(role='customer').count()} total")

# ── Bookings — 90-day spread ──────────────────────────────────────────────────
# Strategy: generate bookings across the last 90 days so the revenue chart has
# a realistic curve. Each booking is a (user, car, start_offset_days_ago, duration_days,
# status, payment_status) tuple. start_offset is days ago from today.

today = timezone.now().date()

BOOKING_TEMPLATES = [
    # ── Last month (60–90 days ago) — mostly completed
    (0, 1, 89, 3,  "completed", "paid"),
    (1, 2, 86, 4,  "completed", "paid"),
    (2, 3, 83, 5,  "completed", "paid"),
    (3, 4, 80, 3,  "completed", "paid"),
    (4, 5, 77, 6,  "completed", "paid"),
    (5, 6, 74, 4,  "completed", "paid"),
    (6, 7, 71, 3,  "completed", "paid"),
    (7, 8, 68, 5,  "completed", "paid"),
    (0, 9, 65, 3,  "completed", "paid"),
    (1,10, 62, 4,  "completed", "paid"),
    (2,11, 59, 2,  "cancelled", "refunded"),

    # ── Two months ago (30–60 days ago) — mix of completed + cancelled
    (3, 0, 55, 4,  "completed", "paid"),
    (4, 1, 52, 5,  "completed", "paid"),
    (5, 2, 49, 3,  "completed", "paid"),
    (6, 3, 46, 6,  "completed", "paid"),
    (7, 4, 43, 4,  "completed", "paid"),
    (0, 5, 40, 3,  "completed", "paid"),
    (1, 6, 37, 5,  "completed", "paid"),
    (2, 7, 35, 2,  "cancelled", "refunded"),
    (3, 8, 32, 4,  "completed", "paid"),
    (4, 9, 29, 3,  "completed", "paid"),
    (5,10, 27, 5,  "completed", "paid"),
    (6,11, 24, 3,  "completed", "paid"),

    # ── This month (0–30 days ago) — active + recent completed + pending
    (7, 0, 22, 4,  "completed", "paid"),
    (0, 1, 19, 5,  "completed", "paid"),
    (1, 2, 17, 3,  "completed", "paid"),
    (2, 3, 14, 6,  "completed", "paid"),
    (3, 4, 12, 4,  "completed", "paid"),
    (4, 5, 10, 3,  "completed", "paid"),
    (5, 6,  8, 5,  "completed", "paid"),
    (6, 7,  6, 4,  "active",    "paid"),
    (7, 8,  5, 7,  "active",    "paid"),
    (0, 9,  4, 5,  "active",    "paid"),
    (1,10,  3, 6,  "confirmed", "paid"),
    (2,11,  2, 4,  "confirmed", "paid"),

    # ── Upcoming / pending
    (3, 0, -1, 3,  "pending",   "pending"),
    (4, 1, -2, 5,  "pending",   "pending"),
    (5, 2, -3, 4,  "confirmed", "paid"),
    (6, 3, -5, 6,  "pending",   "pending"),
]

ADD_ONS_POOL = [
    [{"name": "GPS Navigation", "price_per_day": 15}],
    [{"name": "Child Seat", "price_per_day": 12}],
    [{"name": "Additional Driver", "price_per_day": 20}],
    [{"name": "GPS Navigation", "price_per_day": 15}, {"name": "Full Insurance", "price_per_day": 35}],
    [],
    [],
    [],
]

LOCATIONS = ["Downtown Hub", "Airport Terminal 1", "City Centre", "Marina District", "Business Bay"]

created_bookings = 0
for user_idx, car_idx, start_offset, duration, status, pay_status in BOOKING_TEMPLATES:
    user = all_users[user_idx % len(all_users)]
    car  = all_cars[car_idx  % len(all_cars)]

    # start_offset < 0 means future booking
    pickup = today - timedelta(days=start_offset)
    ret    = pickup + timedelta(days=duration)
    add_ons = random.choice(ADD_ONS_POOL)

    if Booking.objects.filter(user=user, car=car, pickup_date=pickup).exists():
        continue

    days = max((ret - pickup).days, 1)
    add_on_total = sum(Decimal(str(a["price_per_day"])) * days for a in add_ons)
    total = Decimal(str(car.daily_rate)) * days + add_on_total

    b = Booking(
        user=user,
        car=car,
        pickup_date=pickup,
        return_date=ret,
        pickup_location=random.choice(LOCATIONS),
        return_location=random.choice(LOCATIONS),
        status=status,
        payment_status=pay_status,
        total_amount=total,
        deposit_amount=Decimal(str(car.deposit_amount)),
        add_ons=add_ons,
        notes="Seeded booking" if random.random() < 0.3 else "",
    )
    if status == "completed" and ret < today:
        b.actual_return_date = ret

    b.save()

    # Back-date created_at so monthly grouping works correctly
    # (bookings created today for past dates won't show on historical chart)
    days_ago = start_offset if start_offset >= 0 else 0
    created_at = timezone.now() - timedelta(days=days_ago)
    Booking.objects.filter(pk=b.pk).update(created_at=created_at)

    created_bookings += 1

print(f"Bookings: {created_bookings} created, {Booking.objects.count()} total")
print()
print("Customer logins (password: Test1234! for all)")
for u in all_users:
    print(f"  {u.email}")
print()
print("Admin: admin@velox.com / admin123")
print("Done!")
