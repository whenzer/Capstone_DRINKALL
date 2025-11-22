interface RegistrationArgs {
  email: string;
  password: string;
  contact?: string | null;
  firstname: string;
  middlename?: string | undefined;
  lastname: string;
  dateofbirth: string;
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
  } as const;
}

export default buildRegistrationPayload;
