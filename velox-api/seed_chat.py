"""
VELOX Chat Seeder — run with: cd velox-api && python seed_chat.py
Creates realistic chat rooms and messages for the admin dashboard demo.
"""
import os, sys, django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from accounts.models import User
from chat.models import ChatRoom, Message

admin = User.objects.filter(role="admin").first()
customers = list(User.objects.filter(role="customer"))

if not admin:
    print("No admin user found. Run seed.py first.")
    sys.exit(1)

CONVERSATIONS = [
    {
        "customer_email": "isabelle.chen@email.com",
        "subject": "Can I extend my rental for the BMW M5?",
        "messages": [
            ("customer", "Hi, I wanted to ask about extending my current rental."),
            ("admin",    "Hello Isabelle! Of course, I can help with that. Which booking are you referring to?"),
            ("customer", "It's the BMW M5 Competition, I currently have it until Jun 11."),
            ("admin",    "Let me check availability for you right away."),
            ("admin",    "Great news! The BMW M5 is available until Jun 14. We can extend it for you. That would be an additional $840."),
            ("customer", "Perfect! Can I extend by 2 days?"),
            ("admin",    "Absolutely. I've updated the booking. Your new return date is Jun 13. An invoice for $560 will be sent to your email."),
            ("customer", "Wonderful, thank you so much!"),
        ],
    },
    {
        "customer_email": "marcus.okonkwo@email.com",
        "subject": "Lost item inquiry",
        "messages": [
            ("customer", "Hi there, I returned the Porsche 911 earlier today and I think I left my sunglasses in the glove compartment."),
            ("admin",    "Hello Marcus! We'll check the vehicle immediately. Can you describe them?"),
            ("customer", "They're Oakley aviators with a gold frame."),
            ("admin",    "Found them! Please stop by the Downtown Hub between 9am-6pm to collect them. We'll hold them at reception."),
            ("customer", "That's a relief, thank you!"),
        ],
    },
    {
        "customer_email": "sofia.reyes@email.com",
        "subject": "Booking inquiry for Range Rover",
        "messages": [
            ("admin",    "Hello Sofia! Hope you're enjoying the Range Rover Sport."),
            ("customer", "The pickup was smooth, thanks! The car is amazing."),
            ("admin",    "Glad to hear it! Don't hesitate to reach out if you need anything."),
        ],
    },
    {
        "customer_email": "luca.ferrari@email.com",
        "subject": "Document requirements",
        "messages": [
            ("customer", "What documents do I need to bring for pickup tomorrow?"),
            ("admin",    "Hi Luca! You'll need: valid driver's license, the credit card used for payment, and a passport or national ID."),
            ("customer", "Got it, thank you!"),
        ],
    },
    {
        "customer_email": "aisha.patel@email.com",
        "subject": "Availability inquiry - Porsche Cayenne",
        "messages": [
            ("customer", "Is the Porsche Cayenne GTS still available for Jun 20?"),
            ("admin",    "Hi Aisha! Let me check that for you."),
            ("admin",    "Yes, the Porsche Cayenne GTS is available Jun 20-27. Would you like to book it?"),
            ("customer", "Yes please! Can I do that through the app?"),
            ("admin",    "Absolutely, just use the booking form and we'll confirm within 2 hours."),
        ],
    },
]

created_rooms = 0
created_msgs  = 0

for conv in CONVERSATIONS:
    try:
        customer = User.objects.get(email=conv["customer_email"])
    except User.DoesNotExist:
        print(f"Customer {conv['customer_email']} not found, skipping.")
        continue

    room, room_created = ChatRoom.objects.get_or_create(
        user=customer,
        subject=conv["subject"],
        defaults={"admin": admin, "status": "open"},
    )
    if room_created:
        created_rooms += 1

    for role, content in conv["messages"]:
        sender = customer if role == "customer" else admin
        if not Message.objects.filter(room=room, sender=sender, content=content).exists():
            Message.objects.create(
                room=room,
                sender=sender,
                content=content,
                message_type="text",
            )
            created_msgs += 1

print(f"ChatRooms: {created_rooms} created, {ChatRoom.objects.count()} total")
print(f"Messages: {created_msgs} created, {Message.objects.count()} total")
print("Done!")
