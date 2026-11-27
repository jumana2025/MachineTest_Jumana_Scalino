import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import menuService from "../../api/menuService";
import { asArray, getId, readField, resolveImageUrl } from "../../api/responseUtils";
import { adminResources } from "../../admin/adminResources";

function toBoolean(val) {
    if (val === false || val === 0 || val === "0" || val === "false" || !val) return false;
    return true;
}

const emptyForm = (fields) =>
    Object.fromEntries(
        fields.map((field) => [
            field.name,
            field.defaultValue ?? (field.type === "checkbox" ? false : ""),
        ])
    );

function recordForm(record, fields) {
    const data = emptyForm(fields);
    for (const field of fields) {
        const value = readField(record, field.name, data[field.name]);
        data[field.name] = field.type === "checkbox" ? toBoolean(value) : value;
        if (field.type === "image" && field.existingImageField) {
            data[field.existingImageField] =
                readField(record, field.existingImageField) ||
                readField(record, "ImagePath") ||
                readField(record, "CustomerImagePath") ||
                "";
            data[field.fileNameField] = readField(record, field.fileNameField, "");
        }
    }
    if (record) data.Id = getId(record);
    return data;
}

function formatCell(value, field, categories = []) {
    if (value === null || value === undefined || value === "") return "—";

    if (field === "CategoryId") {
        const matched = categories.find((cat) => String(getId(cat)) === String(value));
        return matched ? readField(matched, "Name", String(value)) : String(value);
    }

    if (field === "IsClosed" || field === "IsActive" || field === "IsViewed") {
        return toBoolean(value) ? "Yes" : "No";
    }

    if (field === "Price" || field === "OfferPrice") {
        const num = Number(value);
        return Number.isNaN(num) ? String(value) : `$${num.toFixed(2)}`;
    }

    if (field === "Date" || field === "CreatedOn") {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
    }

    return String(value);
}

function AdminField({ field, value, onChange, categories, imagePreview }) {
    const id = `field-${field.name}`;

    if (field.type === "image") {
        return (
            <div className="admin-field">
                <label htmlFor={id}>{field.label}</label>
                {imagePreview && (
                    <img
                        className="admin-image-preview"
                        src={imagePreview}
                        alt="Selected preview"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                )}
                <input id={id} type="file" accept="image/*" onChange={onChange} />
                <small>Select an image file. It will be converted to Base64 for the API.</small>
            </div>
        );
    }

    if (field.type === "category") {
        return (
            <div className="admin-field">
                <label htmlFor={id}>{field.label}</label>
                <select id={id} value={value} onChange={onChange} required={field.required}>
                    <option value="">Choose a category</option>
                    {categories.map((category, index) => (
                        <option key={getId(category) ?? index} value={getId(category)}>
                            {readField(category, "Name", "Category")}
                        </option>
                    ))}
                </select>
            </div>
        );
    }

    if (field.type === "checkbox") {
        return (
            <label className="admin-checkbox" htmlFor={id}>
                <input id={id} type="checkbox" checked={toBoolean(value)} onChange={onChange} />
                <span>{field.label}</span>
            </label>
        );
    }

    const common = {
        id,
        name: field.name,
        value: value ?? "",
        onChange,
        required: field.required,
        maxLength: field.maxLength,
        min: field.min,
        max: field.max,
        step: field.step,
    };

    return (
        <div className="admin-field">
            <label htmlFor={id}>{field.label}</label>
            {field.type === "textarea" ? (
                <textarea {...common} rows="3" />
            ) : (
                <input {...common} type={field.type || "text"} />
            )}
        </div>
    );
}

export default function AdminEntityPageRoute() {
    const { section } = useParams();
    return <AdminEntityEditor key={section} section={section} />;
}

function resolveSectionKey(section) {
    const map = {
        categories: "categories",
        category: "categories",
        menus: "menus",
        menu: "menus",
        team: "teams",
        teams: "teams",
        testimonials: "testimonials",
        testimonial: "testimonials",
        hours: "hours",
        openinghours: "hours",
        reservations: "reservations",
        reservation: "reservations",
        messages: "messages",
        message: "messages",
        contact: "messages",
    };
    return map[section?.toLowerCase()] || "menus";
}

function AdminEntityEditor({ section }) {
    const key = resolveSectionKey(section);
    const config = adminResources[key] || adminResources.menus;
    const [records, setRecords] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [editing, setEditing] = useState(null);
    const [editorOpen, setEditorOpen] = useState(false);
    const [form, setForm] = useState(() => emptyForm(config.fields || []));
    const [busy, setBusy] = useState(false);
    const [fileBusy, setFileBusy] = useState(false);
    const [imagePreview, setImagePreview] = useState("");

    const refresh = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await config.load();
            setRecords(asArray(response));
        } catch (requestError) {
            setError(requestError.message);
            setRecords([]);
        } finally {
            setLoading(false);
        }
    }, [config]);

    useEffect(() => {
        let active = true;

        async function loadRecords() {
            try {
                const response = await config.load();
                if (active) setRecords(asArray(response));
            } catch (requestError) {
                if (active) {
                    setError(requestError.message);
                    setRecords([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadRecords();

        if (key === "menus") {
            menuService
                .getCategories()
                .then((response) => active && setCategories(asArray(response)))
                .catch(() => active && setCategories([]));
        }

        return () => {
            active = false;
        };
    }, [config, key]);

    const currentLabel = useMemo(
        () =>
            editing
                ? `Edit ${readField(editing, config.fields?.[0]?.name, "record")}`
                : `Add new ${config.title.toLowerCase().replace(/s$/, "")}`,
        [editing, config]
    );

    function startCreate() {
        setEditing(null);
        setEditorOpen(true);
        setForm(emptyForm(config.fields || []));
        setImagePreview("");
        setNotice("");
        setError("");
    }

    function startEdit(record) {
        setEditing(record);
        setEditorOpen(true);
        setForm(recordForm(record, config.fields || []));

        const imageField = config.fields?.find((f) => f.type === "image");
        if (imageField) {
            const existing = resolveImageUrl(
                record,
                imageField.name,
                "ImagePath",
                "CustomerImagePath",
                imageField.existingImageField
            );
            setImagePreview(existing);
        } else {
            setImagePreview("");
        }

        setNotice("");
        setError("");
    }

    function updateField(field, event) {
        if (field.type === "image") {
            const file = event.target.files?.[0];
            if (!file) return;

            if (file.size > 5 * 1024 * 1024) {
                setError("Choose an image smaller than 5 MB.");
                event.target.value = "";
                return;
            }

            setFileBusy(true);
            const reader = new FileReader();
            reader.onload = () => {
                const encoded = String(reader.result).split(",")[1] || "";
                setForm((current) => ({
                    ...current,
                    [field.name]: encoded,
                    [field.fileNameField]: file.name,
                }));
                setImagePreview(String(reader.result));
                setFileBusy(false);
            };
            reader.onerror = () => {
                setError("The selected image could not be read.");
                setFileBusy(false);
            };
            reader.readAsDataURL(file);
            return;
        }

        const nextValue = field.type === "checkbox" ? event.target.checked : event.target.value;
        setForm((current) => ({ ...current, [field.name]: nextValue }));
    }

    async function save(event) {
        event.preventDefault();
        setBusy(true);
        setError("");
        setNotice("");

        const payload = {};
        for (const field of config.fields || []) {
            let value = form[field.name];

            if (field.type === "number" || field.type === "category") {
                value = value === "" ? (field.defaultValue ?? 0) : Number(value);
            }
            if (field.type === "checkbox") {
                value = toBoolean(value);
            }
            if (typeof value === "string") {
                value = value.trim();
            }

            payload[field.name] = value;

            if (field.type === "image") {
                payload[field.fileNameField] = form[field.fileNameField] || "";
                payload[field.existingImageField] = form[field.existingImageField] || "";
            }
        }

        if (editing) {
            payload.Id = Number(getId(editing));
        } else {
            payload.Id = 0;
        }

        try {
            if (editing) {
                await config.update(payload);
            } else {
                await config.create(payload);
            }

            setNotice(editing ? "Record updated successfully." : "Record created successfully.");
            setEditing(null);
            setEditorOpen(false);
            setForm(emptyForm(config.fields || []));
            setImagePreview("");
            await refresh();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function remove(record) {
        const id = getId(record);
        if (id === undefined || id === null) {
            setError("This record has no ID, so it cannot be removed.");
            return;
        }

        const name = readField(record, config.fields?.[0]?.name || config.columns[0], `#${id}`);
        if (!window.confirm(`Are you sure you want to delete "${name}" from ${config.title}?`)) {
            return;
        }

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await config.remove(id);
            setNotice("Record deleted successfully.");
            await refresh();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="admin-content">
            <div className="admin-page-heading">
                <div>
                    <p className="eyebrow">ADMIN PANEL / {config.title.toUpperCase()}</p>
                    <h1>{config.title}</h1>
                    <p>{config.description}</p>
                </div>
                {!config.readOnly && (
                    <button className="admin-primary-button" type="button" onClick={startCreate}>
                        + Add new
                    </button>
                )}
            </div>

            {notice && <p className="admin-notice" role="status">{notice}</p>}
            {error && <p className="admin-error" role="alert">{error}</p>}

            {editorOpen && !config.readOnly && (
                <form className="admin-editor" onSubmit={save}>
                    <div className="admin-editor-heading">
                        <h2>{currentLabel}</h2>
                        <button
                            type="button"
                            className="admin-text-button"
                            onClick={() => {
                                setEditing(null);
                                setEditorOpen(false);
                            }}
                        >
                            Close
                        </button>
                    </div>
                    <div className="admin-form-grid">
                        {config.fields.map((field) => (
                            <AdminField
                                key={field.name}
                                field={field}
                                value={form[field.name]}
                                categories={categories}
                                imagePreview={imagePreview}
                                onChange={(event) => updateField(field, event)}
                            />
                        ))}
                    </div>
                    <div className="admin-editor-actions">
                        <button className="admin-primary-button" type="submit" disabled={busy || fileBusy}>
                            {busy
                                ? "Saving…"
                                : fileBusy
                                ? "Reading image…"
                                : editing
                                ? "Save changes"
                                : "Create record"}
                        </button>
                        <button
                            className="admin-secondary-button"
                            type="button"
                            onClick={() => {
                                setEditing(null);
                                setEditorOpen(false);
                                setError("");
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <section className="admin-table-card">
                <div className="admin-table-heading">
                    <h2>{config.title}</h2>
                    <button className="admin-text-button" type="button" onClick={refresh} disabled={loading}>
                        {loading ? "Refreshing…" : "Refresh"}
                    </button>
                </div>
                {loading && <p className="resource-state" role="status">Loading records…</p>}
                {!loading && !error && records.length === 0 && (
                    <p className="resource-empty">No records found.</p>
                )}
                {!loading && records.length > 0 && (
                    <div className="admin-table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    {config.columns.map((column) => (
                                        <th key={column}>
                                            {column === "CategoryId" ? "Category" : column.replace(/([A-Z])/g, " $1").trim()}
                                        </th>
                                    ))}
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {records.map((record, index) => (
                                    <tr key={getId(record) ?? index}>
                                        {config.columns.map((column) => (
                                            <td key={column}>
                                                {formatCell(readField(record, column), column, categories)}
                                            </td>
                                        ))}
                                        <td className="admin-row-actions">
                                            {!config.readOnly && (
                                                <button type="button" onClick={() => startEdit(record)}>
                                                    Edit
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="admin-delete-button"
                                                onClick={() => remove(record)}
                                                disabled={busy}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
