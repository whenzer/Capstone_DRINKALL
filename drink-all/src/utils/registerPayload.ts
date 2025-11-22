interface RegistrationArgs {
  email: string;
  password: string;
  contact?: string | null;
  firstname: string;
  middlename?: string | undefined;
  lastname: string;
  dateofbirth: string;
  /** Optional Base64-encoded ID image string (data URL) */
  idCard?: string | null;
  /** Optional registration flow id (uuid) used for cross-device auto-login */
  registrationFlowId?: string | null;
}

export function buildRegistrationPayload(args: RegistrationArgs) {
  return {
    email: args.email,
    password: args.password,
    contact: args.contact || '',
    firstname: args.firstname,
    middlename: args.middlename || undefined,
    lastname: args.lastname,
    dateofbirth: args.dateofbirth,
    ...(args.idCard ? { idCard: args.idCard } : {}),
    ...(args.registrationFlowId ? { registrationFlowId: args.registrationFlowId } : {}),
  } as const;
}

export default buildRegistrationPayload;
