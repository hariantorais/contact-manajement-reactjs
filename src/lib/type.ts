export type User = {
  id: number;
  name: string;
  username: string;
  email?: string;
  phone?: string;
};

export interface Contact {
  id: number;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  page?: number;
  size?: number;
}

export type NewContact = Omit<Contact, "id">;

export interface ContactFilter {
  name?: string;
  email?: string;
  phone?: string;
  page?: number;
}
