# Student Record Management System (Singly Linked List)

**Subject:** Data Structures and Applications  
**Department:** Computer Science and Engineering  
**Institution:** BGS College of Engineering and Technology  

An interactive Data Structures web application and visual Singly Linked List engine demonstrating how student records are dynamically created, inserted, searched, filtered by semester, displayed, and deleted using genuine node objects and pointer links—alongside a complete GCC-compilable C program, RGB Colour themes, and PDF downloads.

---

## Key Features

- **Genuine Singly Linked List Engine (`src/dsa/SinglyLinkedList.ts`)**:
  - Uses `StudentNode` class instances with `usn`, `name`, `semester`, `department`, and `next: StudentNode | null` pointers.
  - Maintains an explicit `head` pointer without using arrays as the backing storage structure.
- **All 6 Required Linked List Operations**:
  1. **Insert at Beginning** — `O(1)`
  2. **Insert at End** — `O(n)`
  3. **Display All Records** — `O(n)` (with display-only sorting that preserves underlying list pointers)
  4. **Display by Semester (1–8)** — `O(n)`
  5. **Insert After a Given Name** — `O(n)` (handles missing targets and duplicate names cleanly)
  6. **Delete Student by USN or Name** — `O(n)` (handles empty list, head node, middle node, last node, not found, and duplicate names)
- **Role-Based Portals (Student & Teacher)**:
  - **Student Login**: Read-only access to Dashboard, Records, Visualizer, Search, Semester Filter, C Source Code, and PDF downloads.
  - **Teacher Login**: Authenticated access with full Insert and Delete operations.
- **Interactive Linked List Visualizer**:
  - Horizontal chain diagram: `HEAD → [Student | NEXT] → ... → NULL`
  - Step-by-Step Execution Player with **Previous Step**, **Next Step**, **Auto Play**, and **Reset** controls
- **Complete C Source Code & PDF Exports**:
  - Syntax-highlighted C implementation (`student_linked_list.c`) with Copy & Download PDF buttons
  - Export student records (all or semester-filtered) to PDF via `jsPDF`
- **RGB Colour Theme Switcher & Persistence**:
  - Switch between RGB Balanced, Red RGB, Green RGB, and Blue RGB background palettes
  - Automatic `localStorage` persistence with Reset Demo Data & Clear List controls

---

## Project Folder Structure

```text
├── index.html
├── metadata.json
├── package.json
├── README.md
├── tsconfig.json
├── vite.config.ts
└── src
    ├── App.tsx                        # Main application shell, sidebar, topbar & state orchestration
    ├── index.css                      # Tailwind CSS & typography variables
    ├── main.tsx                       # React entry point
    ├── dsa
    │   ├── rgbThemes.ts               # RGB Colour background & accent palette presets
    │   ├── types.ts                   # TypeScript interfaces for nodes, steps & logs
    │   └── SinglyLinkedList.ts        # StudentNode & SinglyLinkedList class + step trace generator
    ├── data
    │   └── cProgramSource.ts          # Complete GCC-compilable C program & sample I/O
    ├── utils
    │   └── pdfExport.ts               # jsPDF export generators for records & C code
    └── components
        ├── CCodeView.tsx              # C Source Code viewer & PDF downloader
        ├── ConfirmModal.tsx           # Accessible confirmation modal
        ├── DashboardView.tsx          # KPI cards, RGB chart, preview & operation log
        ├── DeleteView.tsx             # Delete by USN / Name page
        ├── InsertView.tsx             # Insert Beginning / End / After Name page
        ├── LinkedListDiagram.tsx      # Reusable horizontal node-and-arrow visualizer
        ├── LoginView.tsx              # Student & Teacher login cards with RGB Colour switcher
        ├── RecordsView.tsx            # Display All + Search + Display-Only Sort + PDF export
        ├── SearchView.tsx             # Search Student page
        ├── SemesterFilterView.tsx     # Display by Semester (1–8) + PDF export
        ├── ToastBanner.tsx            # Notification banner
        └── VisualizerView.tsx         # Full Step-by-Step Visualizer & sandbox
```

---

## Installation & Run Instructions (VS Code)

1. **Prerequisites**: Install [Node.js](https://nodejs.org/) (v18 or later) and VS Code.
2. **Open Project**: Extract or clone the project folder and open it in VS Code.
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.
5. **Type-Check & Production Build**:
   ```bash
   npm run lint
   npm run build
   ```

### Compiling the Included C Program Locally

1. Open the **C Source Code** page in the app and click **Download C File** to save `student_linked_list.c`.
2. Compile and execute with GCC:
   ```bash
   gcc student_linked_list.c -o student_sll
   ./student_sll
   ```

---

## Sample Student Records

| USN | Name | Semester | Department |
| :--- | :--- | :---: | :--- |
| `1BG23CS001` | Aarav Sharma | 3 | CSE |
| `1BG23CS018` | Diya Nair | 3 | CSE |
| `1BG22IS042` | Karthik Rao | 5 | ISE |
| `1BG23AI011` | Meera Kulkarni | 3 | AIML |
| `1BG21EC027` | Rohan Deshmukh | 7 | ECE |
| `1BG24CS009` | Sneha Hegde | 1 | CSE |

---

## Testing Checklist

1. **Insert at Beginning**: Add a student on the *Insert Student* page and verify it becomes `HEAD` (`#1`) with `O(1)` time.
2. **Insert at End**: Add a student at the end and verify the previous tail node's `NEXT` pointer updates from `NULL` to the new node's address.
3. **Insert After Name**: Enter an existing student's name and verify the new node splices immediately after that node. Test a missing name to verify error handling.
4. **Delete Student**: Test deleting the first (`HEAD`) node, a middle node, the last (`TAIL`) node, and deleting when the list is empty (`Clear List`).
5. **Semester Filter**: Select Semesters `1` through `8` on *Semester Filter* and confirm matching counts and empty-semester messages.
6. **Duplicate USN Validation**: Attempt inserting an existing USN (e.g., `1BG23CS001`) and verify the duplicate check blocks insertion.
7. **Step-by-Step Visualizer**: Use *Step-by-Step* on any operation and step through with *Next Step*, *Previous Step*, *Auto Play*, and *Reset*.
8. **Persistence**: Refresh the browser and confirm records persist via `localStorage`, then click *Reset Demo Data* to restore defaults.
