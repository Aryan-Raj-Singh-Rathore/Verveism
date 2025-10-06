interface OTPCredential extends Credential {
  code: string;
}

interface CredentialRequestOptions {
  otp?: {
    transport: string[];
  };
}
