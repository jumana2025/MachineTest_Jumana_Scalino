import { useState } from "react";
import cafeService from "../../api/cafeService";

const emptyReservation = {
    FullName: "",
    PhoneNo: "",
    Date: "",
    Time: "",
    BookingCount: "2",
    Comment: "",
};

function validateReservation(form) {
    if (!form.FullName.trim()) {
        return "Please enter your name.";
    }
    const digits = form.PhoneNo.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
        return "Please enter a valid phone number (7–15 digits).";
    }
    if (!form.Date) {
        return "Please choose a reservation date.";
    }
    if (!form.Time) {
        return "Please choose a reservation time.";
    }
    const guests = Number(form.BookingCount);
    if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
        return "Guests must be between 1 and 20.";
    }
    return "";
}

export default function Reservation() {
    const [form, setForm] = useState(emptyReservation);
    const [status, setStatus] = useState({ busy: false, error: "", success: "" });

    function update(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    }

    async function submit(event) {
        event.preventDefault();
        const validationError = validateReservation(form);
        if (validationError) {
            setStatus({ busy: false, error: validationError, success: "" });
            return;
        }

        setStatus({ busy: true, error: "", success: "" });
        try {
            await cafeService.createReservation({
                FullName: form.FullName.trim(),
                PhoneNo: form.PhoneNo.trim(),
                Date: new Date(`${form.Date}T00:00:00.000Z`).toISOString(),
                Time: form.Time,
                BookingCount: Number(form.BookingCount),
                Comment: form.Comment.trim(),
            });
            setForm(emptyReservation);
            setStatus({ busy: false, error: "", success: "Thanks! Your reservation request has been sent." });
        } catch (error) {
            setStatus({ busy: false, error: error.message, success: "" });
        }
    }

    return (
        <div className="site-form-page">
            <div className="form-intro">
                <p className="eyebrow">WE’LL SAVE YOU A SEAT</p>
                <h1>Come sit a while.</h1>
                <p>Send a reservation request and we’ll be in touch to confirm your table.</p>
            </div>
            <form className="site-form" onSubmit={submit} noValidate>
                <div className="form-field">
                    <label htmlFor="reservation-name">Your name</label>
                    <input
                        id="reservation-name"
                        name="FullName"
                        value={form.FullName}
                        onChange={update}
                        autoComplete="name"
                        required
                        maxLength={100}
                    />
                </div>
                <div className="form-field">
                    <label htmlFor="reservation-phone">Phone number</label>
                    <input
                        id="reservation-phone"
                        name="PhoneNo"
                        type="tel"
                        value={form.PhoneNo}
                        onChange={update}
                        autoComplete="tel"
                        required
                        maxLength={25}
                    />
                </div>
                <div className="form-row">
                    <div className="form-field">
                        <label htmlFor="reservation-date">Date</label>
                        <input
                            id="reservation-date"
                            name="Date"
                            type="date"
                            value={form.Date}
                            onChange={update}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="reservation-time">Time</label>
                        <input
                            id="reservation-time"
                            name="Time"
                            type="time"
                            value={form.Time}
                            onChange={update}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="reservation-guests">Guests</label>
                        <input
                            id="reservation-guests"
                            name="BookingCount"
                            type="number"
                            min="1"
                            max="20"
                            value={form.BookingCount}
                            onChange={update}
                            required
                        />
                    </div>
                </div>
                <div className="form-field">
                    <label htmlFor="reservation-comment">
                        Anything we should know? <span>(optional)</span>
                    </label>
                    <textarea
                        id="reservation-comment"
                        name="Comment"
                        value={form.Comment}
                        onChange={update}
                        rows="4"
                        maxLength={500}
                    />
                </div>
                {status.error && <p className="form-message form-error" role="alert">{status.error}</p>}
                {status.success && <p className="form-message form-success" role="status">{status.success}</p>}
                <button className="button button-dark" type="submit" disabled={status.busy}>
                    {status.busy ? "Sending…" : "Request a table"}
                </button>
            </form>
        </div>
    );
}
