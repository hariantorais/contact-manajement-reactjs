type TextInputProps = {
  label?: string;
  name: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: string; // optional fontawesome icon
};

const TextInput = ({
  label,
  name,
  type = "text",
  placeholder = "",
  value,
  onChange,
  icon, // optional fontawesome icon
}: TextInputProps) => {
  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={name}
          className="block text-gray-300 text-sm font-medium mb-2"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <i className={`${icon} text-gray-500`} />
          </div>
        )}

        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full ${
            icon ? "pl-10" : "pl-3"
          } pr-3 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 
          text-white rounded-lg focus:outline-none focus:ring-2 
          focus:ring-blue-500 focus:border-blue-500 transition-all duration-200`}
          required
        />
      </div>
    </div>
  );
};

export default TextInput;
