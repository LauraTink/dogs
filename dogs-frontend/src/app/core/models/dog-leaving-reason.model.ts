export type LeavingReason = 
  | 'Transferred'
  | 'Retired (Put Down)'
  | 'KIA'
  | 'Rejected'
  | 'Retired (Re-housed)'
  | 'Died';

export enum LeavingReasonEnum {
  transferred = 'Transferred',
  retired_put_down = 'Retired (Put Down)',
  kia = 'KIA',
  rejected = 'Rejected',
  retired_rehoused = 'Retired (Re-housed)',
  died = 'Died'
}