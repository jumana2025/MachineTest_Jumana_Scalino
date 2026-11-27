import { useState } from "react";
import cafeService from "../../api/cafeService";

const emptyMessage = { Name: "", Email: "", Message: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContact(form) {
    if (!form.Name.trim()) {
        return "Please enter your name.";
    }
    if (!emailPattern.test(form.Email.trim())) {
        return "Please enter a valid email address.";
    }
    if (form.Message.trim().length < 5) {
        return "Please enter a message of at least 5 characters.";
    }
    return "";
}

export default function Contact() {
    const [form, setForm] = useState(emptyMessage);
    const [status, setStatus] = useState({ busy: false, error: "", success: "" });

    function update(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    }

    async function submit(event) {
        event.preventDefault();
        const validationError = validateContact(form);
        if (validationError) {
            setStatus({ busy: false, error: validationError, success: "" });
            return;
        }

        setStatus({ busy: true, error: "", success: "" });
        try {
            await cafeService.createMessage({
                Name: form.Name.trim(),
                Email: form.Email.trim(),
                Message: form.Message.trim(),
                IsViewed: false,
            });
            setForm(emptyMessage);
            setStatus({ busy: false, error: "", success: "Thanks for reaching out. We’ll get back to you soon." });
        } catch (error) {
            setStatus({ busy: false, error: error.message, success: "" });
        }
    }

    return (
        <div className="site-form-page">
            <div className="form-intro">
                <p className="eyebrow">SAY HELLO</p>
                <h1>We’d love to hear from you.</h1>
                <p>Questions, kind words, or a note about your visit — our inbox is open.</p>
            </div>
            <form className="site-form" onSubmit={submit} noValidate>
                <div className="form-field">
                    <label htmlFor="contact-name">Your name</label>
                    <input
                        id="contact-name"
                        name="Name"
                        value={form.Name}
                        onChange={update}
                        autoComplete="name"
                        required
                        maxLength={100}
                    />
                </div>
                <div className="form-field">
                    <label htmlFor="contact-email">Email address</label>
                    <input
                        id="contact-email"
                        name="Email"
                        type="email"
                        value={form.Email}
                        onChange={update}
                        autoComplete="email"
                        required
                        maxLength={150}
                    />
                </div>
                <div className="form-field">
                    <label htmlFor="contact-message">Message</label>
                    <textarea
                        id="contact-message"
                        name="Message"
                        value={form.Message}
                        onChange={update}
                        rows="6"
                        required
                        minLength={5}
                        maxLength={2000}
                    />
                </div>
                {status.error && <p className="form-message form-error" role="alert">{status.error}</p>}
                {status.success && <p className="form-message form-success" role="status">{status.success}</p>}
                <button className="button button-dark" type="submit" disabled={status.busy}>
                    {status.busy ? "Sending…" : "Send your note"}
                </button>
            </form>
        </div>
    );
}
