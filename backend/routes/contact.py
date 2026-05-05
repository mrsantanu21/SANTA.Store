from fastapi import APIRouter
from ..models import ContactForm, ContactResponse

router = APIRouter()


@router.post("/contact-submit", response_model=ContactResponse)
async def contact_submit(form: ContactForm):
    """Receive and log a contact form submission."""
    print(f"\n[SANTA. INQUIRY RECEIVED]")
    print(f"  From   : {form.name} <{form.email}>")
    print(f"  Subject: {form.subject}")
    print(f"  Message: {form.message}\n")

    return ContactResponse(
        status="received",
        message=f"Thank you, {form.name.split()[0]}. Your enquiry has been received with the utmost care. A SANTA. representative will be in touch within 24 hours.",
    )
