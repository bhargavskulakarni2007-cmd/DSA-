import {
  AnimationNodeSnapshot,
  AnimationStep,
  NodeVisualState,
  OperationResult,
  PointerTag,
  StudentRecord,
  StudentRecordInput,
  ValidationResult,
} from './types';

/**
 * Node structure representing a single student record in memory.
 * Equivalent to C struct student { ... struct student *next; };
 */
export class StudentNode {
  usn: string;
  name: string;
  semester: number;
  department: string;
  next: StudentNode | null;
  readonly address: string;

  constructor(
    usn: string,
    name: string,
    semester: number,
    department: string,
    address: string
  ) {
    this.usn = usn;
    this.name = name;
    this.semester = semester;
    this.department = department;
    this.next = null;
    this.address = address;
  }
}

export const SAMPLE_STUDENTS: StudentRecordInput[] = [
  {
    usn: '1BG23CS001',
    name: 'Aarav Sharma',
    semester: 3,
    department: 'CSE',
  },
  {
    usn: '1BG23CS018',
    name: 'Diya Nair',
    semester: 3,
    department: 'CSE',
  },
  {
    usn: '1BG22IS042',
    name: 'Karthik Rao',
    semester: 5,
    department: 'ISE',
  },
  {
    usn: '1BG23AI011',
    name: 'Meera Kulkarni',
    semester: 3,
    department: 'AIML',
  },
  {
    usn: '1BG21EC027',
    name: 'Rohan Deshmukh',
    semester: 7,
    department: 'ECE',
  },
  {
    usn: '1BG24CS009',
    name: 'Sneha Hegde',
    semester: 1,
    department: 'CSE',
  },
];

/**
 * Custom Singly Linked List implementation.
 * All student records are stored exclusively as linked StudentNode objects
 * starting from `head` and terminating at `null`.
 */
export class SinglyLinkedList {
  head: StudentNode | null = null;
  private addressCounter = 0x1000;

  private allocateAddress(): string {
    this.addressCounter += 0x40;
    return `0x${this.addressCounter.toString(16).toUpperCase()}`;
  }

  /**
   * Traverses from head to null to capture a read-only snapshot for React rendering
   * and step-by-step algorithm playback without replacing the linked list.
   */
  private captureSnapshot(
    overrides?: Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[]; nextOverride?: string | null }
    >
  ): AnimationNodeSnapshot[] {
    const snapshots: AnimationNodeSnapshot[] = [];
    let current = this.head;

    while (current !== null) {
      const override = overrides?.get(current);
      const pointers: PointerTag[] = override?.pointers ? [...override.pointers] : [];
      if (current === this.head && !pointers.includes('HEAD')) {
        pointers.unshift('HEAD');
      }

      snapshots.push({
        usn: current.usn,
        name: current.name,
        semester: current.semester,
        department: current.department,
        address: current.address,
        nextAddress:
          override && override.nextOverride !== undefined
            ? override.nextOverride
            : current.next
              ? current.next.address
              : null,
        visualState: override?.visualState ?? 'normal',
        pointers,
      });

      current = current.next;
    }

    return snapshots;
  }

  private nodeToFloatingSnapshot(
    node: StudentNode,
    visualState: NodeVisualState,
    nextAddressOverride: string | null = null
  ): AnimationNodeSnapshot {
    return {
      usn: node.usn,
      name: node.name,
      semester: node.semester,
      department: node.department,
      address: node.address,
      nextAddress: nextAddressOverride,
      visualState,
      pointers: ['newNode'],
    };
  }

  hasDuplicateUSN(usn: string): boolean {
    const normalized = usn.trim().toUpperCase();
    let current = this.head;
    while (current !== null) {
      if (current.usn.trim().toUpperCase() === normalized) {
        return true;
      }
      current = current.next;
    }
    return false;
  }

  countMatchingNames(name: string): number {
    const normalized = name.trim().toLowerCase();
    let count = 0;
    let current = this.head;
    while (current !== null) {
      if (current.name.trim().toLowerCase() === normalized) {
        count += 1;
      }
      current = current.next;
    }
    return count;
  }

  validateStudentInput(input: StudentRecordInput, checkUniqueUSN = true): ValidationResult {
    const errors: ValidationResult['errors'] = {};
    const trimmedUsn = input.usn.trim().toUpperCase();
    const trimmedName = input.name.trim();
    const trimmedDept = input.department.trim();
    const semNumber = Number(input.semester);

    if (!trimmedUsn) {
      errors.usn = 'USN is required and cannot be blank.';
    } else if (trimmedUsn.length < 3) {
      errors.usn = 'USN must be at least 3 characters.';
    } else if (checkUniqueUSN && this.hasDuplicateUSN(trimmedUsn)) {
      errors.usn = `Duplicate USN "${trimmedUsn}" already exists in the linked list.`;
    }

    if (!trimmedName) {
      errors.name = 'Student name is required.';
    }

    if (!Number.isInteger(semNumber) || semNumber < 1 || semNumber > 8) {
      errors.semester = 'Semester must be an integer between 1 and 8.';
    }

    if (!trimmedDept) {
      errors.department = 'Department name is required.';
    }

    const valid = Object.keys(errors).length === 0;
    return {
      valid,
      errors,
      sanitized: valid
        ? {
            usn: trimmedUsn,
            name: trimmedName,
            semester: semNumber,
            department: trimmedDept,
          }
        : undefined,
    };
  }

  /**
   * OPERATION 1: INSERT AT BEGINNING — O(1)
   */
  insertAtBeginning(input: StudentRecordInput): OperationResult {
    const validation = this.validateStudentInput(input, true);
    if (!validation.valid || !validation.sanitized) {
      const firstErr = Object.values(validation.errors)[0] || 'Invalid input.';
      return {
        success: false,
        message: firstErr,
        nodesTraversed: 0,
        complexity: 'O(1)',
        steps: [],
      };
    }

    const { usn, name, semester, department } = validation.sanitized;
    const newNode = new StudentNode(usn, name, semester, department, this.allocateAddress());
    const steps: AnimationStep[] = [];
    const oldHead = this.head;

    // Step 1: Allocate newNode in memory
    steps.push({
      stepNumber: 1,
      title: 'Step 1: Create new StudentNode',
      description: `Allocate memory at ${newNode.address} for ${newNode.name} (${newNode.usn}) with next = NULL.`,
      codeSnippet: `newNode = createNode("${usn}", "${name}", ${semester}, "${department}");`,
      headAddress: oldHead ? oldHead.address : null,
      nodes: this.captureSnapshot(),
      floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', null),
      pointerSummary: `HEAD = ${oldHead ? oldHead.address : 'NULL'} | newNode = ${newNode.address}`,
    });

    // Step 2: Point newNode.next to current head
    steps.push({
      stepNumber: 2,
      title: 'Step 2: Link newNode.next = head',
      description: oldHead
        ? `Set newNode.next to point to the current head node (${oldHead.usn} at ${oldHead.address}).`
        : 'List is empty (head == NULL), so newNode.next remains NULL.',
      codeSnippet: 'newNode->next = head;',
      headAddress: oldHead ? oldHead.address : null,
      nodes: this.captureSnapshot(),
      floatingNewNode: this.nodeToFloatingSnapshot(
        newNode,
        'inserted',
        oldHead ? oldHead.address : null
      ),
      pointerSummary: `newNode->next = ${oldHead ? oldHead.address : 'NULL'}`,
    });

    // Perform actual pointer mutation
    newNode.next = this.head;
    this.head = newNode;

    // Step 3: Update head pointer to newNode
    const postMap = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    postMap.set(newNode, { visualState: 'inserted', pointers: ['HEAD', 'newNode'] });

    steps.push({
      stepNumber: 3,
      title: 'Step 3: Update head = newNode',
      description: `HEAD now points to ${newNode.address} (${newNode.name}). Insertion at beginning completed in constant O(1) time.`,
      codeSnippet: 'head = newNode;',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(postMap),
      floatingNewNode: null,
      pointerSummary: `HEAD = ${this.head.address} (${newNode.usn})`,
    });

    return {
      success: true,
      message: `Inserted ${name} (${usn}) at the beginning of the linked list.`,
      affectedUsn: usn,
      nodesTraversed: 0,
      complexity: 'O(1)',
      steps,
    };
  }

  /**
   * OPERATION 2: INSERT AT END — O(n)
   */
  insertAtEnd(input: StudentRecordInput): OperationResult {
    const validation = this.validateStudentInput(input, true);
    if (!validation.valid || !validation.sanitized) {
      const firstErr = Object.values(validation.errors)[0] || 'Invalid input.';
      return {
        success: false,
        message: firstErr,
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
      };
    }

    const { usn, name, semester, department } = validation.sanitized;
    const newNode = new StudentNode(usn, name, semester, department, this.allocateAddress());
    const steps: AnimationStep[] = [];
    let traversed = 0;

    // Step 1: Allocate newNode
    steps.push({
      stepNumber: 1,
      title: 'Step 1: Create new StudentNode',
      description: `Allocate memory at ${newNode.address} for ${newNode.name} (${newNode.usn}) with next = NULL.`,
      codeSnippet: `newNode = createNode("${usn}", "${name}", ${semester}, "${department}");`,
      headAddress: this.head ? this.head.address : null,
      nodes: this.captureSnapshot(),
      floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', null),
      pointerSummary: `newNode = ${newNode.address} | newNode->next = NULL`,
    });

    if (this.head === null) {
      this.head = newNode;
      const map = new Map<StudentNode, { visualState?: NodeVisualState; pointers?: PointerTag[] }>();
      map.set(newNode, { visualState: 'inserted', pointers: ['HEAD', 'newNode'] });

      steps.push({
        stepNumber: 2,
        title: 'Step 2: Handle empty list (head == NULL)',
        description: `Since head is NULL, assign head = newNode (${newNode.address}).`,
        codeSnippet: 'if (head == NULL) { head = newNode; }',
        headAddress: this.head.address,
        nodes: this.captureSnapshot(map),
        floatingNewNode: null,
        pointerSummary: `HEAD = ${this.head.address}`,
      });

      return {
        success: true,
        message: `List was empty. Inserted ${name} (${usn}) as the HEAD node.`,
        affectedUsn: usn,
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps,
      };
    }

    // Traverse to the last node
    let temp: StudentNode = this.head;
    traversed = 1;

    while (temp.next !== null) {
      const map = new Map<StudentNode, { visualState?: NodeVisualState; pointers?: PointerTag[] }>();
      map.set(temp, { visualState: 'traversing', pointers: temp === this.head ? ['HEAD', 'curr'] : ['curr'] });

      steps.push({
        stepNumber: steps.length + 1,
        title: `Step ${steps.length + 1}: Traverse node (${temp.usn})`,
        description: `curr points to ${temp.name} (${temp.address}). Since curr.next != NULL (${temp.next.address}), advance curr = curr.next.`,
        codeSnippet: 'while (temp->next != NULL) { temp = temp->next; }',
        headAddress: this.head.address,
        nodes: this.captureSnapshot(map),
        floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', null),
        pointerSummary: `curr = ${temp.address} -> next = ${temp.next.address}`,
      });

      temp = temp.next;
      traversed += 1;
    }

    // Step: Found last node (temp.next === null)
    const lastMap = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    lastMap.set(temp, {
      visualState: 'traversing',
      pointers: temp === this.head ? ['HEAD', 'curr'] : ['curr'],
    });
    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Reached last node (${temp.usn})`,
      description: `curr.next is NULL at ${temp.name} (${temp.address}). Ready to link last node to newNode.`,
      codeSnippet: '// temp->next == NULL reached',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(lastMap),
      floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', null),
      pointerSummary: `curr = ${temp.address} | curr->next = NULL`,
    });

    // Perform actual link update
    temp.next = newNode;

    const finalMap = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    finalMap.set(newNode, { visualState: 'inserted', pointers: ['newNode'] });
    finalMap.set(temp, {
      visualState: 'normal',
      pointers: temp === this.head ? ['HEAD', 'curr'] : ['curr'],
    });

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Link lastNode.next = newNode`,
      description: `Updated ${temp.usn}.next from NULL to ${newNode.address}. ${newNode.name} is now the tail node pointing to NULL.`,
      codeSnippet: 'temp->next = newNode;',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(finalMap),
      floatingNewNode: null,
      pointerSummary: `${temp.usn}->next = ${newNode.address} | ${newNode.usn}->next = NULL`,
    });

    return {
      success: true,
      message: `Appended ${name} (${usn}) at the end after traversing ${traversed} node(s).`,
      affectedUsn: usn,
      nodesTraversed: traversed,
      complexity: 'O(n)',
      steps,
    };
  }

  /**
   * OPERATION 3: DISPLAY ALL RECORDS — O(n)
   */
  displayAll(): StudentRecord[] {
    const records: StudentRecord[] = [];
    let current = this.head;
    let position = 1;

    while (current !== null) {
      records.push({
        usn: current.usn,
        name: current.name,
        semester: current.semester,
        department: current.department,
        address: current.address,
        nextAddress: current.next ? current.next.address : null,
        position,
      });
      current = current.next;
      position += 1;
    }

    return records;
  }

  /**
   * OPERATION 4: DISPLAY BY SEMESTER — O(n)
   */
  displayBySemester(semester: number): OperationResult {
    const sem = Number(semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      return {
        success: false,
        message: 'Semester must be an integer between 1 and 8.',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
        matchedRecords: [],
      };
    }

    const matched: StudentRecord[] = [];
    const steps: AnimationStep[] = [];
    let current = this.head;
    let position = 1;
    let traversed = 0;

    if (this.head === null) {
      steps.push({
        stepNumber: 1,
        title: 'Step 1: List is empty',
        description: 'head == NULL. No records exist to filter by semester.',
        codeSnippet: 'if (head == NULL) { printf("List is empty"); return; }',
        headAddress: null,
        nodes: [],
        pointerSummary: 'HEAD = NULL',
      });
      return {
        success: true,
        message: `Linked list is empty. 0 students found in Semester ${sem}.`,
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps,
        matchedRecords: [],
      };
    }

    const matchedNodes = new Set<StudentNode>();

    while (current !== null) {
      traversed += 1;
      const isMatch = current.semester === sem;
      if (isMatch) {
        matchedNodes.add(current);
        matched.push({
          usn: current.usn,
          name: current.name,
          semester: current.semester,
          department: current.department,
          address: current.address,
          nextAddress: current.next ? current.next.address : null,
          position,
        });
      }

      const map = new Map<
        StudentNode,
        { visualState?: NodeVisualState; pointers?: PointerTag[] }
      >();
      matchedNodes.forEach((m) => {
        map.set(m, { visualState: 'searching' });
      });
      map.set(current, {
        visualState: isMatch ? 'searching' : 'traversing',
        pointers: current === this.head ? ['HEAD', 'curr'] : ['curr'],
      });

      steps.push({
        stepNumber: steps.length + 1,
        title: `Step ${steps.length + 1}: Check ${current.name} (Sem ${current.semester})`,
        description: isMatch
          ? `Match! ${current.name} (${current.usn}) belongs to Semester ${sem}. Added to filtered result.`
          : `${current.name} is in Semester ${current.semester} != ${sem}. Move curr = curr.next.`,
        codeSnippet: `if (temp->semester == ${sem}) { print(temp); } temp = temp->next;`,
        headAddress: this.head.address,
        nodes: this.captureSnapshot(map),
        pointerSummary: `curr = ${current.address} | Matches so far = ${matched.length}`,
      });

      current = current.next;
      position += 1;
    }

    const finalMap = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    matchedNodes.forEach((m) => {
      finalMap.set(m, { visualState: 'searching' });
    });

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Traversal reached NULL`,
      description: `Completed full traversal of ${traversed} node(s). Found ${matched.length} student(s) in Semester ${sem}.`,
      codeSnippet: '// while (temp != NULL) terminated',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(finalMap),
      pointerSummary: `Traversed ${traversed} nodes | Found ${matched.length} match(es)`,
    });

    return {
      success: true,
      message:
        matched.length > 0
          ? `Found ${matched.length} student(s) in Semester ${sem} after traversing ${traversed} node(s).`
          : `No student records found for Semester ${sem}.`,
      nodesTraversed: traversed,
      complexity: 'O(n)',
      steps,
      matchedRecords: matched,
    };
  }

  /**
   * OPERATION 5: INSERT AFTER A GIVEN NAME — O(n)
   */
  insertAfterName(targetName: string, input: StudentRecordInput): OperationResult {
    const trimmedTarget = targetName.trim();
    if (!trimmedTarget) {
      return {
        success: false,
        message: 'Target student name is required.',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
      };
    }

    const validation = this.validateStudentInput(input, true);
    if (!validation.valid || !validation.sanitized) {
      const firstErr = Object.values(validation.errors)[0] || 'Invalid input.';
      return {
        success: false,
        message: firstErr,
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
      };
    }

    if (this.head === null) {
      return {
        success: false,
        message: `Cannot insert after "${trimmedTarget}" because the linked list is empty (head == NULL).`,
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [
          {
            stepNumber: 1,
            title: 'Step 1: List is empty',
            description: `head == NULL. Target student "${trimmedTarget}" does not exist.`,
            codeSnippet: 'if (head == NULL) { return ERROR; }',
            headAddress: null,
            nodes: [],
            pointerSummary: 'HEAD = NULL',
          },
        ],
      };
    }

    const { usn, name, semester, department } = validation.sanitized;
    const duplicateCount = this.countMatchingNames(trimmedTarget);
    const newNode = new StudentNode(usn, name, semester, department, this.allocateAddress());
    const steps: AnimationStep[] = [];

    // Step 1: Create new node
    steps.push({
      stepNumber: 1,
      title: 'Step 1: Create new node',
      description: `Allocate StudentNode at ${newNode.address} for ${newNode.name} (${newNode.usn}).`,
      codeSnippet: `newNode = createNode("${usn}", "${name}", ${semester}, "${department}");`,
      headAddress: this.head.address,
      nodes: this.captureSnapshot(),
      floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', null),
      pointerSummary: `newNode = ${newNode.address}`,
    });

    // Step 2: Search for first matching target name
    let current: StudentNode | null = this.head;
    let traversed = 0;
    let targetNode: StudentNode | null = null;

    while (current !== null) {
      traversed += 1;
      const isMatch = current.name.trim().toLowerCase() === trimmedTarget.toLowerCase();
      const map = new Map<
        StudentNode,
        { visualState?: NodeVisualState; pointers?: PointerTag[] }
      >();

      map.set(current, {
        visualState: isMatch ? 'searching' : 'traversing',
        pointers:
          current === this.head
            ? [isMatch ? 'target' : 'curr', 'HEAD']
            : [isMatch ? 'target' : 'curr'],
      });

      steps.push({
        stepNumber: steps.length + 1,
        title: isMatch
          ? `Step ${steps.length + 1}: Found target student "${current.name}"`
          : `Step ${steps.length + 1}: Inspecting "${current.name}"`,
        description: isMatch
          ? duplicateCount > 1
            ? `Found first matching occurrence of "${current.name}" (${current.usn}) at ${current.address}. (${duplicateCount} matching names exist; selecting the first match.)`
            : `Found "${current.name}" (${current.usn}) at ${current.address}.`
          : `"${current.name}" does not match "${trimmedTarget}". Advance curr = curr.next.`,
        codeSnippet: isMatch
          ? `// Match found at ${current.address}`
          : 'while (temp != NULL && strcmp(temp->name, target) != 0) temp = temp->next;',
        headAddress: this.head.address,
        nodes: this.captureSnapshot(map),
        floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', null),
        pointerSummary: isMatch
          ? `target = ${current.address} | target->next = ${current.next ? current.next.address : 'NULL'}`
          : `curr = ${current.address}`,
      });

      if (isMatch) {
        targetNode = current;
        break;
      }
      current = current.next;
    }

    if (targetNode === null) {
      steps.push({
        stepNumber: steps.length + 1,
        title: `Step ${steps.length + 1}: Target not found (NULL reached)`,
        description: `Traversed ${traversed} node(s) and reached NULL. Student "${trimmedTarget}" was not found.`,
        codeSnippet: 'if (temp == NULL) { printf("Student not found"); }',
        headAddress: this.head.address,
        nodes: this.captureSnapshot(),
        floatingNewNode: null,
        pointerSummary: 'curr = NULL | Insertion aborted',
      });

      return {
        success: false,
        message: `Student "${trimmedTarget}" was not found in the linked list.`,
        nodesTraversed: traversed,
        complexity: 'O(n)',
        steps,
      };
    }

    // Step 3: Update newNode.next = targetNode.next
    const step3Map = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    step3Map.set(targetNode, {
      visualState: 'searching',
      pointers: targetNode === this.head ? ['HEAD', 'target'] : ['target'],
    });

    const targetNextAddr = targetNode.next ? targetNode.next.address : null;

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Update newNode.next = target.next`,
      description: `Set newNode.next to ${targetNextAddr ?? 'NULL'} so the remainder of the list is preserved before rewiring target.next.`,
      codeSnippet: 'newNode->next = temp->next;',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(step3Map),
      floatingNewNode: this.nodeToFloatingSnapshot(newNode, 'inserted', targetNextAddr),
      pointerSummary: `newNode->next = ${targetNextAddr ?? 'NULL'}`,
    });

    // Actual pointer mutation
    newNode.next = targetNode.next;
    targetNode.next = newNode;

    // Step 4: Update target.next = newNode
    const step4Map = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    step4Map.set(targetNode, {
      visualState: 'searching',
      pointers: targetNode === this.head ? ['HEAD', 'target'] : ['target'],
    });
    step4Map.set(newNode, { visualState: 'inserted', pointers: ['newNode'] });

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Update target.next = newNode`,
      description: `Updated ${targetNode.name}'s next pointer to ${newNode.address}.`,
      codeSnippet: 'temp->next = newNode;',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(step4Map),
      floatingNewNode: null,
      pointerSummary: `${targetNode.usn}->next = ${newNode.address}`,
    });

    // Step 5: Insertion completed
    const step5Map = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    step5Map.set(newNode, { visualState: 'inserted', pointers: ['newNode'] });

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Insertion completed`,
      description: `${newNode.name} (${newNode.usn}) is now linked immediately after ${targetNode.name}.`,
      codeSnippet: '// Pointer links updated successfully',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(step5Map),
      floatingNewNode: null,
      pointerSummary: `HEAD = ${this.head.address} | Length = ${this.getLength()}`,
    });

    return {
      success: true,
      message: `Inserted ${name} (${usn}) immediately after ${targetNode.name} (${targetNode.usn}).`,
      warning:
        duplicateCount > 1
          ? `Multiple students named "${targetNode.name}" exist (${duplicateCount} found). Inserted after the first matching node (${targetNode.usn}).`
          : undefined,
      affectedUsn: usn,
      nodesTraversed: traversed,
      complexity: 'O(n)',
      steps,
    };
  }

  /**
   * OPERATION 6A: DELETE BY USN — O(n)
   */
  deleteByUSN(usn: string): OperationResult {
    const targetUsn = usn.trim().toUpperCase();
    if (!targetUsn) {
      return {
        success: false,
        message: 'USN is required for deletion.',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
      };
    }

    return this.deleteInternal(
      (node) => node.usn.trim().toUpperCase() === targetUsn,
      `USN "${targetUsn}"`,
      false
    );
  }

  /**
   * OPERATION 6B: DELETE BY NAME — O(n)
   */
  deleteByName(name: string): OperationResult {
    const targetName = name.trim();
    if (!targetName) {
      return {
        success: false,
        message: 'Student name is required for deletion.',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
      };
    }

    const dupCount = this.countMatchingNames(targetName);
    return this.deleteInternal(
      (node) => node.name.trim().toLowerCase() === targetName.toLowerCase(),
      `Name "${targetName}"`,
      dupCount > 1,
      dupCount
    );
  }

  private deleteInternal(
    predicate: (node: StudentNode) => boolean,
    label: string,
    hasDuplicates: boolean,
    duplicateCount = 0
  ): OperationResult {
    const steps: AnimationStep[] = [];

    if (this.head === null) {
      steps.push({
        stepNumber: 1,
        title: 'Step 1: Underflow / Empty list check',
        description: 'head == NULL. Cannot delete from an empty linked list.',
        codeSnippet: 'if (head == NULL) { printf("List is empty"); return; }',
        headAddress: null,
        nodes: [],
        pointerSummary: 'HEAD = NULL | Deletion aborted',
      });

      return {
        success: false,
        message: 'Linked list is empty (head == NULL). Nothing to delete.',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps,
      };
    }

    // Case 1: Deleting the HEAD (first) node
    if (predicate(this.head)) {
      const target = this.head;
      const preMap = new Map<
        StudentNode,
        { visualState?: NodeVisualState; pointers?: PointerTag[] }
      >();
      preMap.set(target, { visualState: 'deleting', pointers: ['HEAD', 'curr'] });

      steps.push({
        stepNumber: 1,
        title: 'Step 1: Match found at HEAD node',
        description: `${target.name} (${target.usn}) is the first node. Prepare to advance head = head.next.`,
        codeSnippet: 'temp = head; // Match at first node',
        headAddress: target.address,
        nodes: this.captureSnapshot(preMap),
        pointerSummary: `HEAD = ${target.address} | head->next = ${target.next ? target.next.address : 'NULL'}`,
      });

      const nextNode = target.next;
      const linkMap = new Map<
        StudentNode,
        { visualState?: NodeVisualState; pointers?: PointerTag[] }
      >();
      linkMap.set(target, { visualState: 'deleting', pointers: ['curr'] });
      if (nextNode) {
        linkMap.set(nextNode, { visualState: 'traversing', pointers: ['HEAD'] });
      }

      steps.push({
        stepNumber: 2,
        title: 'Step 2: Update head = head.next',
        description: nextNode
          ? `Move HEAD pointer from ${target.address} to ${nextNode.address} (${nextNode.name}).`
          : 'This was the only node in the list. HEAD becomes NULL.',
        codeSnippet: 'head = head->next;',
        headAddress: nextNode ? nextNode.address : null,
        nodes: this.captureSnapshot(linkMap),
        pointerSummary: `HEAD = ${nextNode ? nextNode.address : 'NULL'}`,
      });

      // Actual pointer removal
      this.head = nextNode;
      target.next = null;

      steps.push({
        stepNumber: 3,
        title: 'Step 3: Free deleted node',
        description: `Deallocated ${target.name} (${target.usn}) at ${target.address}. First node deletion complete.`,
        codeSnippet: 'free(temp);',
        headAddress: this.head ? this.head.address : null,
        nodes: this.captureSnapshot(),
        pointerSummary: `HEAD = ${this.head ? this.head.address : 'NULL'} | Length = ${this.getLength()}`,
      });

      return {
        success: true,
        message: `Deleted HEAD node: ${target.name} (${target.usn}).`,
        warning: hasDuplicates
          ? `Multiple students matched (${duplicateCount} found). Deleted the first matching occurrence (${target.usn}).`
          : undefined,
        affectedUsn: target.usn,
        nodesTraversed: 1,
        complexity: 'O(n)',
        steps,
      };
    }

    // Case 2 & 3: Deleting a middle or last node
    let prev: StudentNode = this.head;
    let curr: StudentNode | null = this.head.next;
    let traversed = 1;

    // Step 1: Check head (not matched)
    const initMap = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    initMap.set(prev, { visualState: 'traversing', pointers: ['HEAD', 'prev'] });
    if (curr) {
      initMap.set(curr, { visualState: 'traversing', pointers: ['curr'] });
    }
    steps.push({
      stepNumber: 1,
      title: `Step 1: Initialize prev and curr pointers`,
      description: `HEAD (${prev.name}) did not match ${label}. Set prev = head (${prev.address}) and curr = head.next.`,
      codeSnippet: 'prev = head; curr = head->next;',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(initMap),
      pointerSummary: `prev = ${prev.address} | curr = ${curr ? curr.address : 'NULL'}`,
    });

    while (curr !== null) {
      traversed += 1;
      const isMatch = predicate(curr);

      const stepMap = new Map<
        StudentNode,
        { visualState?: NodeVisualState; pointers?: PointerTag[] }
      >();
      stepMap.set(prev, {
        visualState: 'normal',
        pointers: prev === this.head ? ['HEAD', 'prev'] : ['prev'],
      });
      stepMap.set(curr, {
        visualState: isMatch ? 'deleting' : 'traversing',
        pointers: ['curr'],
      });

      if (isMatch) {
        const isLast = curr.next === null;
        steps.push({
          stepNumber: steps.length + 1,
          title: `Step ${steps.length + 1}: Found target ${isLast ? '(Last Node)' : '(Middle Node)'}`,
          description: `curr points to ${curr.name} (${curr.usn}) at ${curr.address}. prev is ${prev.name} (${prev.address}).`,
          codeSnippet: '// Target node located at curr',
          headAddress: this.head.address,
          nodes: this.captureSnapshot(stepMap),
          pointerSummary: `prev = ${prev.address} | curr = ${curr.address} | curr->next = ${curr.next ? curr.next.address : 'NULL'}`,
        });

        // Rewire prev.next = curr.next
        const bypassMap = new Map<
          StudentNode,
          { visualState?: NodeVisualState; pointers?: PointerTag[]; nextOverride?: string | null }
        >();
        bypassMap.set(prev, {
          visualState: 'traversing',
          pointers: prev === this.head ? ['HEAD', 'prev'] : ['prev'],
          nextOverride: curr.next ? curr.next.address : null,
        });
        bypassMap.set(curr, {
          visualState: 'deleting',
          pointers: ['curr'],
        });

        steps.push({
          stepNumber: steps.length + 1,
          title: `Step ${steps.length + 1}: Bypass node (prev.next = curr.next)`,
          description: isLast
            ? `Since curr is the last node, set ${prev.usn}.next = NULL.`
            : `Link ${prev.usn}.next directly to ${curr.next?.usn} (${curr.next?.address}), bypassing ${curr.usn}.`,
          codeSnippet: 'prev->next = curr->next;',
          headAddress: this.head.address,
          nodes: this.captureSnapshot(bypassMap),
          pointerSummary: `${prev.usn}->next = ${curr.next ? curr.next.address : 'NULL'}`,
        });

        // Actual pointer deletion
        prev.next = curr.next;
        curr.next = null;

        steps.push({
          stepNumber: steps.length + 1,
          title: `Step ${steps.length + 1}: Free deleted node`,
          description: `Freed ${curr.name} (${curr.usn}) from memory. ${isLast ? 'Last' : 'Middle'} node deletion complete.`,
          codeSnippet: 'free(curr);',
          headAddress: this.head.address,
          nodes: this.captureSnapshot(),
          pointerSummary: `HEAD = ${this.head.address} | Length = ${this.getLength()}`,
        });

        return {
          success: true,
          message: `Deleted ${isLast ? 'last' : 'middle'} node: ${curr.name} (${curr.usn}).`,
          warning: hasDuplicates
            ? `Multiple students matched (${duplicateCount} found). Deleted the first matching occurrence (${curr.usn}).`
            : undefined,
          affectedUsn: curr.usn,
          nodesTraversed: traversed,
          complexity: 'O(n)',
          steps,
        };
      }

      steps.push({
        stepNumber: steps.length + 1,
        title: `Step ${steps.length + 1}: Advance prev and curr`,
        description: `${curr.name} (${curr.usn}) does not match ${label}. Advance prev = curr and curr = curr.next.`,
        codeSnippet: 'prev = curr; curr = curr->next;',
        headAddress: this.head.address,
        nodes: this.captureSnapshot(stepMap),
        pointerSummary: `prev = ${curr.address} | curr = ${curr.next ? curr.next.address : 'NULL'}`,
      });

      prev = curr;
      curr = curr.next;
    }

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Student not found (NULL reached)`,
      description: `Traversed all ${traversed} node(s). No record matched ${label}.`,
      codeSnippet: 'if (curr == NULL) { printf("Student not found"); }',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(),
      pointerSummary: 'curr = NULL | No changes made',
    });

    return {
      success: false,
      message: `No student found matching ${label}.`,
      nodesTraversed: traversed,
      complexity: 'O(n)',
      steps,
    };
  }

  /**
   * SEARCH STUDENT (by USN, Name, or Department) — O(n)
   */
  searchStudent(query: string): OperationResult {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        success: false,
        message: 'Enter a USN, student name, or department to search.',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps: [],
        matchedRecords: [],
      };
    }

    const steps: AnimationStep[] = [];
    const matched: StudentRecord[] = [];
    const matchedNodes = new Set<StudentNode>();

    if (this.head === null) {
      steps.push({
        stepNumber: 1,
        title: 'Step 1: List is empty',
        description: 'head == NULL. Search terminated immediately.',
        codeSnippet: 'if (head == NULL) return;',
        headAddress: null,
        nodes: [],
        pointerSummary: 'HEAD = NULL',
      });
      return {
        success: true,
        message: 'Linked list is empty (0 records).',
        nodesTraversed: 0,
        complexity: 'O(n)',
        steps,
        matchedRecords: [],
      };
    }

    let current: StudentNode | null = this.head;
    let position = 1;
    let traversed = 0;

    while (current !== null) {
      traversed += 1;
      const isMatch =
        current.usn.toLowerCase().includes(q) ||
        current.name.toLowerCase().includes(q) ||
        current.department.toLowerCase().includes(q);

      if (isMatch) {
        matchedNodes.add(current);
        matched.push({
          usn: current.usn,
          name: current.name,
          semester: current.semester,
          department: current.department,
          address: current.address,
          nextAddress: current.next ? current.next.address : null,
          position,
        });
      }

      const map = new Map<
        StudentNode,
        { visualState?: NodeVisualState; pointers?: PointerTag[] }
      >();
      matchedNodes.forEach((m) => map.set(m, { visualState: 'searching' }));
      map.set(current, {
        visualState: isMatch ? 'searching' : 'traversing',
        pointers: current === this.head ? ['HEAD', 'curr'] : ['curr'],
      });

      steps.push({
        stepNumber: steps.length + 1,
        title: isMatch
          ? `Step ${steps.length + 1}: Match found at ${current.usn}`
          : `Step ${steps.length + 1}: Checking ${current.usn}`,
        description: isMatch
          ? `${current.name} (${current.usn}, ${current.department}) matches "${query.trim()}".`
          : `${current.name} (${current.usn}) did not match "${query.trim()}". Advancing curr = curr.next.`,
        codeSnippet: 'if (match(temp, query)) highlight(temp); temp = temp->next;',
        headAddress: this.head.address,
        nodes: this.captureSnapshot(map),
        pointerSummary: `curr = ${current.address} | Matches = ${matched.length}`,
      });

      current = current.next;
      position += 1;
    }

    const finalMap = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    matchedNodes.forEach((m) => finalMap.set(m, { visualState: 'searching' }));

    steps.push({
      stepNumber: steps.length + 1,
      title: `Step ${steps.length + 1}: Search traversal complete`,
      description: `Reached NULL after inspecting ${traversed} node(s). Total matches: ${matched.length}.`,
      codeSnippet: '// Traversal reached NULL',
      headAddress: this.head.address,
      nodes: this.captureSnapshot(finalMap),
      pointerSummary: `Traversed ${traversed} node(s) | ${matched.length} match(es)`,
    });

    return {
      success: true,
      message:
        matched.length > 0
          ? `Found ${matched.length} matching student(s) across ${traversed} traversed node(s).`
          : `No student records matched "${query.trim()}".`,
      nodesTraversed: traversed,
      complexity: 'O(n)',
      steps,
      matchedRecords: matched,
    };
  }

  /**
   * GET LENGTH — Traverses from head to null O(n)
   */
  getLength(): number {
    let count = 0;
    let current = this.head;
    while (current !== null) {
      count += 1;
      current = current.next;
    }
    return count;
  }

  /**
   * CLEAR LIST — Frees head pointer
   */
  clearList(): void {
    this.head = null;
    this.addressCounter = 0x1000;
  }

  /**
   * Computes snapshot of the current linked list state for immediate visual rendering.
   */
  getVisualSnapshot(highlightUsn?: string, highlightState: NodeVisualState = 'normal'): AnimationNodeSnapshot[] {
    const map = new Map<
      StudentNode,
      { visualState?: NodeVisualState; pointers?: PointerTag[] }
    >();
    if (highlightUsn) {
      let curr = this.head;
      while (curr !== null) {
        if (curr.usn.toUpperCase() === highlightUsn.toUpperCase()) {
          map.set(curr, { visualState: highlightState });
        }
        curr = curr.next;
      }
    }
    return this.captureSnapshot(map);
  }

  /**
   * Rebuilds linked list from serialized records (used when restoring localStorage).
   */
  loadFromRecords(records: StudentRecordInput[]): void {
    this.clearList();
    let tail: StudentNode | null = null;

    for (const rec of records) {
      const validation = this.validateStudentInput(rec, true);
      if (!validation.valid || !validation.sanitized) continue;
      const { usn, name, semester, department } = validation.sanitized;
      const node = new StudentNode(usn, name, semester, department, this.allocateAddress());
      if (this.head === null) {
        this.head = node;
        tail = node;
      } else if (tail !== null) {
        tail.next = node;
        tail = node;
      }
    }
  }
}
