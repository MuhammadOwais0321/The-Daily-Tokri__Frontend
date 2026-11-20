export type AddressLabel = "HOME" | "WORK" | "OTHER";

export const ADDRESS_LABELS: readonly { value: AddressLabel; label: string }[] = [
  { value: "HOME", label: "Home" },
  { value: "WORK", label: "Work" },
  { value: "OTHER", label: "Other" },
];

export interface IAddress {
  id: string;
  userId: string;
  addressLine: string;
  city: string;
  county: string;
  postcode: string;
  latitude: number | null;
  longitude: number | null;
  buildingType: string | null;
  label: AddressLabel;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateAddressPayload {
  addressLine: string;
  city: string;
  county: string;
  postcode: string;
  latitude: number;
  longitude: number;
  buildingType?: string;
  label?: AddressLabel;
  isDefault?: boolean;
}

export type IUpdateAddressPayload = Partial<ICreateAddressPayload>;
