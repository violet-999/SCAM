import React, { useState } from 'react';
import { eastAfricanCountries } from '../../lib/eastAfricanCountries';

interface PhoneInputProps {
  value: string;
  onChange: (val: string) => void;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({ value, onChange }) => {
  const [selectedCountry, setSelectedCountry] = useState(eastAfricanCountries[0]);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const country = eastAfricanCountries.find(c => c.code === e.target.value);
    if (country) setSelectedCountry(country);
  };

  return (
    <div className="flex items-center gap-2 w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-brand-lime">
      {/* Country Selector */}
      <select
        value={selectedCountry.code}
        onChange={handleCountryChange}
        className="bg-transparent text-lg border-none focus:outline-none cursor-pointer"
      >
        {eastAfricanCountries.map((c) => (
          <option key={c.code} value={c.code}>
            {c.flag} {c.dialCode}
          </option>
        ))}
      </select>

      {/* Phone Number Input */}
      <input
        type="tel"
        placeholder="Phone number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 bg-transparent text-app-textMain placeholder-app-textMuted focus:outline-none"
      />
    </div>
  );
};