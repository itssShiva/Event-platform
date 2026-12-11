import { inputClass, labelClass } from '../lib/styles';

export default function FieldRenderer({
    fields,
    values,
    errors = {},
    onChange,
    disabled = false,
}) {
    return (
        <div className="space-y-5">
            {fields.map((field) => {
                const id = `field-${field._id}`;
                const value = values[field._id] ?? '';
                const error = errors[field._id];
                const options = Array.isArray(field.options) ? field.options : [];

                return (
                    <div key={field._id}>
                        <label htmlFor={id} className={labelClass}>
                            {field.label}
                            {field.required && (
                                <span className="ml-0.5 text-red-500">*</span>
                            )}
                        </label>

                        {field.type === 'textarea' && (
                            <textarea
                                id={id}
                                rows={4}
                                value={value}
                                onChange={(event) =>
                                    onChange(field._id, event.target.value)
                                }
                                placeholder={field.placeholder}
                                disabled={disabled}
                                className={inputClass}
                            />
                        )}

                        {field.type === 'select' && (
                            <select
                                id={id}
                                value={value}
                                onChange={(event) =>
                                    onChange(field._id, event.target.value)
                                }
                                disabled={disabled}
                                className={inputClass}
                            >
                                <option value="">Select an option</option>
                                {options.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        )}

                        {field.type === 'radio' && (
                            <div className="mt-2 space-y-2">
                                {options.map((option) => (
                                    <label
                                        key={option}
                                        className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                                    >
                                        <input
                                            type="radio"
                                            name={id}
                                            value={option}
                                            checked={value === option}
                                            onChange={() =>
                                                onChange(field._id, option)
                                            }
                                            disabled={disabled}
                                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        {option}
                                    </label>
                                ))}
                            </div>
                        )}

                        {field.type === 'checkbox' && (
                            <div className="mt-2 space-y-2">
                                {options.map((option) => {
                                    const selected = Array.isArray(value)
                                        ? value
                                        : [];

                                    return (
                                        <label
                                            key={option}
                                            className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                                        >
                                            <input
                                                type="checkbox"
                                                value={option}
                                                checked={selected.includes(
                                                    option
                                                )}
                                                onChange={(event) => {
                                                    if (event.target.checked) {
                                                        onChange(field._id, [
                                                            ...selected,
                                                            option,
                                                        ]);
                                                    } else {
                                                        onChange(
                                                            field._id,
                                                            selected.filter(
                                                                (item) =>
                                                                    item !==
                                                                    option
                                                            )
                                                        );
                                                    }
                                                }}
                                                disabled={disabled}
                                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            {option}
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        {!['textarea', 'select', 'radio', 'checkbox'].includes(
                            field.type
                        ) && (
                            <input
                                id={id}
                                type={
                                    field.type === 'phone'
                                        ? 'tel'
                                        : field.type === 'date'
                                          ? 'date'
                                          : field.type === 'number'
                                            ? 'number'
                                            : field.type === 'email'
                                              ? 'email'
                                              : 'text'
                                }
                                value={value}
                                onChange={(event) =>
                                    onChange(field._id, event.target.value)
                                }
                                placeholder={field.placeholder}
                                disabled={disabled}
                                className={inputClass}
                            />
                        )}

                        {error && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                                {error}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
