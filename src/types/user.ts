export interface TreeNode {
  id: string;
  label: string;
  children: string[];
}

export interface UserTree {
  id: string;
  title: string;
  nodes: TreeNode[];
}

export interface UserSettings {
  theme: 'light' | 'dark';
  notifications: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: string;
  updatedAt: string;
  settings: UserSettings;
  tree: UserTree;
}
