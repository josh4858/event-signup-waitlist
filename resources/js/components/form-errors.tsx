type FormErrorsProps = {
    errors: string[];
};

export default function FormErrors({ errors }: FormErrorsProps) {
    if (errors.length === 0) {
        return null;
    }

    return (
        <ul
            role="alert"
            className="flex flex-col gap-1 text-sm text-destructive"
        >
            {errors.map((error) => (
                <li key={error}>{error}</li>
            ))}
        </ul>
    );
}
