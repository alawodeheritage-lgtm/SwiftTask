export interface Task {
  id: string;
  title: string;
  description: string;
  tag: string;
  time: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  status: 'active' | 'completed';
}

// Add this line at the very bottom
export { };