import type { VenueSetting, VenueSettingUpdate } from "@/core/domain/entities/VenueSetting";
import type { SlipInfo } from "@/core/domain/entities/SlipInfo";

export interface IVenueSettingRepository {
  get(): Promise<VenueSetting>;
  update(data: VenueSettingUpdate): Promise<VenueSetting>;
  getSlipInfo(): Promise<SlipInfo>;
  updateSlipInfo(data: SlipInfo): Promise<SlipInfo>;
}
