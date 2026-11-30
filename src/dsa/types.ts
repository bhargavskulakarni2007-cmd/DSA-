export interface StudentRecordInput {
  usn: string;
  name: string;
  semester: number;
  department: string;
}

export interface StudentRecord extends StudentRecordInput {
  address: string;
  nextAddress: string | null;
  position: number;
}

export type NodeVisualState =
  | 'normal'
  | 'inserted'
  | 'searching'
  | 'deleting'
  | 'traversing';

export type PointerTag = 'HEAD' | 'curr' | 'prev' | 'newNode' | 'target';

export interface AnimationNodeSnapshot {
  usn: string;
  name: string;
  semester: number;
  department: string;
  address: string;
  nextAddress: string | null;
  visualState: NodeVisualState;
  pointers: PointerTag[];
}

export interface AnimationStep {
  stepNumber: number;
  title: string;
  description: string;
  codeSnippet: string;
  headAddress: string | null;
  nodes: AnimationNodeSnapshot[];
  floatingNewNode?: AnimationNodeSnapshot | null;
  pointerSummary: string;
}

export type OperationType =
  | 'INSERT_BEGINNING'
  | 'INSERT_END'
  | 'INSERT_AFTER_NAME'
  | 'DELETE_USN'
  | 'DELETE_NAME'
  | 'SEARCH'
  | 'FILTER_SEMESTER'
  | 'CLEAR'
  | 'RESET';

export interface OperationLogEntry {
  id: string;
  operation: OperationType;
  label: string;
  summary: string;
  complexity: string;
  nodesTraversed: number;
  timestamp: string;
  status: 'success' | 'error' | 'info';
}

export interface OperationResult {
  success: boolean;
  message: string;
  warning?: string;
  affectedUsn?: string;
  nodesTraversed: number;
  complexity: string;
  steps: AnimationStep[];
  matchedRecords?: StudentRecord[];
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    usn?: string;
    name?: string;
    semester?: string;
    department?: string;
    targetName?: string;
  };
  sanitized?: StudentRecordInput;
}

export type UserRole = 'student' | 'teacher';

export type NavPage =
  | 'dashboard'
  | 'records'
  | 'visualizer'
  | 'insert'
  | 'search'
  | 'semester'
  | 'delete'
  | 'c-code';

export type RgbThemeId = 'rgb-classic' | 'red' | 'green' | 'blue';

