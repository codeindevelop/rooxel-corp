export interface DashboardActivityItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  ip?: string;
  location?: string;
  device?: string;
}
