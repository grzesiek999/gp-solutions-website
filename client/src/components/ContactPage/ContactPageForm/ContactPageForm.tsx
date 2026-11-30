
import {useRef, useState} from "react";
import {Turnstile, type TurnstileInstance} from "@marsidev/react-turnstile";
import styles from './ContactPageForm.module.scss';
import Button from "../../Button/Button.tsx";


const ContactPageForm = () => {

    const [formData, setFormData] = useState({
        full_name: "",
        company: "",
        phone: "",
        email: "",
        message: "",
    });

    const [status, setStatus] = useState<
        'idle' | 'sending' | 'success' | 'error'
    >('idle');

    const [errorMessage, setErrorMessage] = useState("");

    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

    const turnstileRef = useRef<TurnstileInstance>(null);
    const sendingRef = useRef(false);

    const handleFocus = (
        event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        event.currentTarget.placeholder = '';
    };

    const handleBlur = (
        event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
        placeholder: string
    ) => {
        event.currentTarget.placeholder = placeholder;
    };

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const {name, value} = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (sendingRef.current) return;

        if (!turnstileToken) {
            setStatus("error");
            setErrorMessage(
                "Potwierdź, że nie jesteś robotem."
            );
            return;
        }

        sendingRef.current = true;

        setStatus("sending");
        setErrorMessage("");

        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/contact`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...formData,
                        turnstile_token: turnstileToken,
                    }),
                }
            );

            if (response.status === 403) {
                throw new Error(
                    "Weryfikacja bezpieczeństwa nie powiodła się. Spróbuj ponownie."
                );
            }

            if (response.status === 429) {
                throw new Error(
                    "Zbyt wiele prób wysłania wiadomości. Odczekaj chwilę."
                );
            }

            if (response.status === 422) {
                throw new Error(
                    "Sprawdź poprawność danych formularza."
                );
            }

            if (!response.ok) {
                throw new Error(
                    "Nie udało się wysłać wiadomości. Spróbuj ponownie."
                );
            }

            setStatus("success");

            setFormData({
                full_name: '',
                company: '',
                phone: '',
                email: '',
                message: ''
            });

        } catch (error) {
            setStatus("error");

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Coś poszło nie tak, spróbuj ponownie."
            );

        } finally {
            setTurnstileToken(null);
            turnstileRef.current?.reset();
            sendingRef.current = false;
        }
    };

    const sendMessIconPath = '/icons/email-send-icon.png';

    return (
        <div className={styles.contactPageFormDiv}>

            <span className={styles.contactPageFormTitle}>
                Wyślij wiadomość
            </span>

            <form onSubmit={handleSubmit}>

                <label htmlFor="full_name">
                    Imię i nazwisko
                </label>

                <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    required
                    maxLength={150}
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Wpisz imię i nazwisko"
                    onFocus={handleFocus}
                    onBlur={(event) =>
                        handleBlur(event, "Wpisz imię i nazwisko")
                    }
                />

                <label htmlFor="company">
                    Nazwa firmy
                </label>

                <input
                    type="text"
                    id="company"
                    name="company"
                    maxLength={150}
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Wpisz nazwę firmy"
                    onFocus={handleFocus}
                    onBlur={(event) =>
                        handleBlur(event, "Wpisz nazwę firmy")
                    }
                />

                <label htmlFor="phone">
                    Telefon
                </label>

                <input
                    type="tel"
                    id="phone"
                    name="phone"
                    pattern="(\+48)?[0-9]{9}"
                    maxLength={30}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Wpisz numer telefonu"
                    onFocus={handleFocus}
                    onBlur={(event) =>
                        handleBlur(event, "Wpisz numer telefonu")
                    }
                />

                <label htmlFor="email">
                    Email
                </label>

                <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Wpisz adres e-mail"
                    onFocus={handleFocus}
                    onBlur={(event) =>
                        handleBlur(event, "Wpisz adres e-mail")
                    }
                />

                <label htmlFor="message">
                    Wiadomość
                </label>

                <textarea
                    name="message"
                    id="message"
                    required
                    rows={5}
                    maxLength={5000}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Napisz, w czym możemy pomóc..."
                    onFocus={handleFocus}
                    onBlur={(event) =>
                        handleBlur(event, "Napisz, w czym możemy pomóc...")
                    }
                />

                <div className={styles.turnstileDiv}>

                    <Turnstile
                        ref={turnstileRef}
                        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                        options={{
                            action: "contact",
                            theme: "light",
                            size: "flexible",
                            language: "pl",
                            refreshExpired: "auto",
                        }}
                        onSuccess={(token) => {
                            setTurnstileToken(token);
                        }}
                        onExpire={() => {
                            setTurnstileToken(null);
                        }}
                        onError={() => {
                            setTurnstileToken(null);
                        }}
                        onTimeout={() => {
                            setTurnstileToken(null);
                        }}
                    />

                </div>

                <div className={styles.buttonDivInf}>

                    <Button type="submit">

                        <span>
                            {status === 'sending'
                                ? 'Wysyłanie...'
                                : 'Wyślij wiadomość'}
                        </span>

                        <img
                            src={sendMessIconPath}
                            alt="Ikona wysyłania wiadomości"
                        />

                    </Button>

                    <div aria-live="polite">
                        {status === 'success' && (
                            <p>Wiadomość wysłana pomyślnie!</p>
                        )}

                        {status === 'error' && (
                            <p>{errorMessage}</p>
                        )}
                    </div>

                </div>

            </form>

        </div>
    );
};

export default ContactPageForm;
