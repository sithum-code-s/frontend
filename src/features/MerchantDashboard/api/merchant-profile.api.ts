import { api } from "../../../lib/api";
import type { IMerchantProfile, IUpdateMerchantProfileDTO } from "../types/merchant-profile.types";

const BASE = '/merchant-profile';

export const getMyProfile = async (): Promise<IMerchantProfile> => {
  const res = await api.get(BASE);
  return res.data.profile;
};

export const updateProfile = async (data: IUpdateMerchantProfileDTO): Promise<IMerchantProfile> => {
  const res = await api.patch(BASE, data);
  return res.data.profile;
};
