import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import axios from 'axios';

interface OtpVerificationProps {
  email: string;
  onVerify: (otp: string) => void;
  isLogin?: boolean;
}

const OtpVerification: React.FC<OtpVerificationProps> = ({ email, onVerify, isLogin = false }) => {
  const [otp, setOtp] = useState(new Array(6).fill(''));
  const [error, setError] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if ('OTPCredential' in window) {
      const ac = new AbortController();
      navigator.credentials.get({
        otp: { transport: ['sms'] },
        signal: ac.signal
      }).then(otpCredential => {
        if (otpCredential && (otpCredential as OTPCredential).code) {
          setOtp((otpCredential as OTPCredential).code.split(''));
          toast.success('OTP auto-filled!');
        }
      }).catch(err => {
        // Silently handle errors - WebOTP is optional enhancement
        // Only log non-abort/non-timeout errors for debugging
        if (err.name !== 'AbortError' && err.name !== 'InvalidStateError') {
          console.log('WebOTP API error:', err.name, err.message);
        }
      });
      return () => ac.abort();
    }
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Focus next input
    if (element.nextSibling && element.value) {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        // For login, just call the callback with the OTP
        onVerify(otp.join(''));
      } else {
        // For registration, verify the OTP first
        await authAPI.verifyOtp({ email, otp: otp.join('') });
        toast.success('Email verified successfully!');
        onVerify(otp.join(''));
      }
    } catch (err) {
      setError('Invalid or expired OTP.');
      toast.error('Invalid or expired OTP.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <h2 className="text-2xl font-bold mb-4">Enter OTP</h2>
      <p className="mb-4">An OTP has been sent to {email}</p>
      <form onSubmit={handleSubmit} className="flex flex-col items-center">
        <div className="flex justify-center space-x-2 mb-4">
          {otp.map((data, index) => {
            return (
              <input
                key={index}
                type="text"
                name="otp"
                maxLength={1}
                className="w-12 h-12 text-center text-2xl border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={data}
                onChange={e => handleChange(e.target, index)}
                onFocus={e => e.target.select()}
                ref={el => inputRefs.current[index] = el}
              />
            );
          })}
        </div>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition-colors">Verify</button>
      </form>
    </div>
  );
};

export default OtpVerification;
