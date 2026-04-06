import { api } from "../../../lib/api";
import type { IUserProfile, IUpdateUserProfileDTO } from "../types/user-profile.types";

const BASE = '/user-profile';

export const getMyProfile = async (): Promise<IUserProfile> => {
  const res = await api.get(BASE);
  return res.data.profile;
};

export const updateProfile = async (data: IUpdateUserProfileDTO): Promise<IUserProfile> => {
  const res = await api.patch(BASE, data);
  return res.data.profile;
};
