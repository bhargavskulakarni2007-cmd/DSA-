export const C_SOURCE_CODE = `/*
 * Student Record Management System Using Singly Linked List
 * Subject: Data Structures and Applications
 * Department: Computer Science and Engineering
 * Institution: BGS College of Engineering and Technology
 *
 * Compile: gcc student_linked_list.c -o student_sll
 * Run:     ./student_sll
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

/* Node structure representing each student record */
struct student {
    char usn[20];
    char name[50];
    int semester;
    char department[30];
    struct student *next;
};

struct student *head = NULL;

/* Utility: Strip trailing newline from fgets input */
void trimNewline(char *str) {
    size_t len = strlen(str);
    if (len > 0 && str[len - 1] == '\\n') {
        str[len - 1] = '\\0';
    }
}

/* Utility: Case-insensitive string comparison */
int equalsIgnoreCase(const char *a, const char *b) {
    while (*a && *b) {
        if (tolower((unsigned char)*a) != tolower((unsigned char)*b)) {
            return 0;
        }
        a++;
        b++;
    }
    return (*a == '\\0' && *b == '\\0');
}

/* Utility: Check for duplicate USN before insertion */
int isDuplicateUSN(const char *usn) {
    struct student *temp = head;
    while (temp != NULL) {
        if (equalsIgnoreCase(temp->usn, usn)) {
            return 1;
        }
        temp = temp->next;
    }
    return 0;
}

/* Create and dynamically allocate a new student node */
struct student *createNode(const char *usn, const char *name, int semester, const char *department) {
    struct student *newNode = (struct student *)malloc(sizeof(struct student));
    if (newNode == NULL) {
        printf("Memory allocation failed!\\n");
        return NULL;
    }

    strncpy(newNode->usn, usn, sizeof(newNode->usn) - 1);
    newNode->usn[sizeof(newNode->usn) - 1] = '\\0';

    strncpy(newNode->name, name, sizeof(newNode->name) - 1);
    newNode->name[sizeof(newNode->name) - 1] = '\\0';

    newNode->semester = semester;

    strncpy(newNode->department, department, sizeof(newNode->department) - 1);
    newNode->department[sizeof(newNode->department) - 1] = '\\0';

    newNode->next = NULL;
    return newNode;
}

/* Helper to read and validate student details from standard input */
int readStudentInput(char *usn, char *name, int *semester, char *department) {
    printf("Enter USN: ");
    if (fgets(usn, 20, stdin) == NULL) return 0;
    trimNewline(usn);
    if (strlen(usn) == 0) {
        printf("Error: USN cannot be empty.\\n");
        return 0;
    }
    if (isDuplicateUSN(usn)) {
        printf("Error: Duplicate USN '%s' already exists.\\n", usn);
        return 0;
    }

    printf("Enter Student Name: ");
    if (fgets(name, 50, stdin) == NULL) return 0;
    trimNewline(name);
    if (strlen(name) == 0) {
        printf("Error: Student name cannot be empty.\\n");
        return 0;
    }

    printf("Enter Semester (1 to 8): ");
    if (scanf("%d", semester) != 1) {
        while (getchar() != '\\n');
        printf("Error: Invalid semester input.\\n");
        return 0;
    }
    while (getchar() != '\\n'); /* clear leftover newline */

    if (*semester < 1 || *semester > 8) {
        printf("Error: Semester must be between 1 and 8.\\n");
        return 0;
    }

    printf("Enter Department: ");
    if (fgets(department, 30, stdin) == NULL) return 0;
    trimNewline(department);
    if (strlen(department) == 0) {
        printf("Error: Department cannot be empty.\\n");
        return 0;
    }

    return 1;
}

/* OPERATION 1: Insert a new student node at the beginning — O(1) */
void insertBeginning(void) {
    char usn[20], name[50], department[30];
    int semester;

    if (!readStudentInput(usn, name, &semester, department)) {
        return;
    }

    struct student *newNode = createNode(usn, name, semester, department);
    if (newNode == NULL) return;

    newNode->next = head;
    head = newNode;

    printf("Success: %s (%s) inserted at the beginning.\\n", name, usn);
}

/* OPERATION 2: Insert a new student node at the end — O(n) */
void insertEnd(void) {
    char usn[20], name[50], department[30];
    int semester;

    if (!readStudentInput(usn, name, &semester, department)) {
        return;
    }

    struct student *newNode = createNode(usn, name, semester, department);
    if (newNode == NULL) return;

    if (head == NULL) {
        head = newNode;
    } else {
        struct student *temp = head;
        while (temp->next != NULL) {
            temp = temp->next;
        }
        temp->next = newNode;
    }

    printf("Success: %s (%s) appended at the end.\\n", name, usn);
}

/* OPERATION 3: Display all student records from head to NULL — O(n) */
void display(void) {
    if (head == NULL) {
        printf("\\nLinked list is empty. No student records to display.\\n");
        return;
    }

    struct student *temp = head;
    int count = 0;

    printf("\\n%-14s %-22s %-10s %-15s\\n", "USN", "Name", "Semester", "Department");
    printf("------------------------------------------------------------------\\n");

    while (temp != NULL) {
        printf("%-14s %-22s %-10d %-15s\\n",
               temp->usn, temp->name, temp->semester, temp->department);
        temp = temp->next;
        count++;
    }

    printf("------------------------------------------------------------------\\n");
    printf("Total Student Records: %d\\n", count);
}

/* OPERATION 4: Display student records filtered by semester — O(n) */
void displaySemester(int targetSem) {
    if (targetSem < 1 || targetSem > 8) {
        printf("Error: Semester must be between 1 and 8.\\n");
        return;
    }

    if (head == NULL) {
        printf("\\nLinked list is empty.\\n");
        return;
    }

    struct student *temp = head;
    int count = 0;

    printf("\\n--- Students in Semester %d ---\\n", targetSem);
    printf("%-14s %-22s %-10s %-15s\\n", "USN", "Name", "Semester", "Department");
    printf("------------------------------------------------------------------\\n");

    while (temp != NULL) {
        if (temp->semester == targetSem) {
            printf("%-14s %-22s %-10d %-15s\\n",
                   temp->usn, temp->name, temp->semester, temp->department);
            count++;
        }
        temp = temp->next;
    }

    if (count == 0) {
        printf("No students found in Semester %d.\\n", targetSem);
    } else {
        printf("Matching Students in Semester %d: %d\\n", targetSem, count);
    }
}

/* OPERATION 5: Insert a new student immediately after a given student name — O(n) */
void insertAfterName(void) {
    if (head == NULL) {
        printf("Error: List is empty. Target student does not exist.\\n");
        return;
    }

    char targetName[50];
    printf("Enter existing student name to insert after: ");
    if (fgets(targetName, sizeof(targetName), stdin) == NULL) return;
    trimNewline(targetName);

    struct student *temp = head;
    while (temp != NULL && !equalsIgnoreCase(temp->name, targetName)) {
        temp = temp->next;
    }

    if (temp == NULL) {
        printf("Error: Student '%s' not found in the linked list.\\n", targetName);
        return;
    }

    printf("Target found: %s (%s). Enter new student details:\\n", temp->name, temp->usn);

    char usn[20], name[50], department[30];
    int semester;
    if (!readStudentInput(usn, name, &semester, department)) {
        return;
    }

    struct student *newNode = createNode(usn, name, semester, department);
    if (newNode == NULL) return;

    newNode->next = temp->next;
    temp->next = newNode;

    printf("Success: Inserted %s (%s) after %s.\\n", name, usn, temp->name);
}

/* OPERATION 6: Delete a student node by USN (mode = 1) or Name (mode = 2) — O(n) */
void deleteStudent(int mode) {
    if (head == NULL) {
        printf("Error: Linked list is empty. Nothing to delete.\\n");
        return;
    }

    char key[50];
    if (mode == 1) {
        printf("Enter USN to delete: ");
    } else {
        printf("Enter Student Name to delete (first match will be removed): ");
    }

    if (fgets(key, sizeof(key), stdin) == NULL) return;
    trimNewline(key);

    struct student *temp = head;
    struct student *prev = NULL;

    while (temp != NULL) {
        int matched = (mode == 1)
                          ? equalsIgnoreCase(temp->usn, key)
                          : equalsIgnoreCase(temp->name, key);
        if (matched) {
            break;
        }
        prev = temp;
        temp = temp->next;
    }

    if (temp == NULL) {
        printf("Error: Student '%s' not found.\\n", key);
        return;
    }

    if (prev == NULL) {
        /* Deleting the head (first) node */
        head = temp->next;
    } else {
        /* Deleting a middle or last node */
        prev->next = temp->next;
    }

    printf("Deleted: %s (%s) from the linked list.\\n", temp->name, temp->usn);
    free(temp);
}

/* Search student by USN, Name, or Department — O(n) */
void searchStudent(void) {
    if (head == NULL) {
        printf("Linked list is empty.\\n");
        return;
    }

    char query[50];
    printf("Enter USN or Name to search: ");
    if (fgets(query, sizeof(query), stdin) == NULL) return;
    trimNewline(query);

    struct student *temp = head;
    int found = 0;

    while (temp != NULL) {
        if (equalsIgnoreCase(temp->usn, query) || equalsIgnoreCase(temp->name, query)) {
            printf("Found -> USN: %s | Name: %s | Sem: %d | Dept: %s\\n",
                   temp->usn, temp->name, temp->semester, temp->department);
            found++;
        }
        temp = temp->next;
    }

    if (found == 0) {
        printf("No matching record found for '%s'.\\n", query);
    }
}

/* Free all allocated nodes before program exit */
void freeList(void) {
    struct student *temp = head;
    while (temp != NULL) {
        struct student *nextNode = temp->next;
        free(temp);
        temp = nextNode;
    }
    head = NULL;
}

int main(void) {
    int choice;
    int sem;

    do {
        printf("\\n===== Student Record Management System (Singly Linked List) =====\\n");
        printf("1. Insert Student at Beginning\\n");
        printf("2. Insert Student at End\\n");
        printf("3. Display All Student Records\\n");
        printf("4. Display Students by Semester\\n");
        printf("5. Insert Student After a Given Name\\n");
        printf("6. Delete Student by USN\\n");
        printf("7. Delete Student by Name\\n");
        printf("8. Search Student\\n");
        printf("9. Exit\\n");
        printf("Enter your choice: ");

        if (scanf("%d", &choice) != 1) {
            while (getchar() != '\\n');
            printf("Invalid input. Please enter a number between 1 and 9.\\n");
            continue;
        }
        while (getchar() != '\\n');

        switch (choice) {
            case 1:
                insertBeginning();
                break;
            case 2:
                insertEnd();
                break;
            case 3:
                display();
                break;
            case 4:
                printf("Enter Semester (1-8): ");
                if (scanf("%d", &sem) == 1) {
                    while (getchar() != '\\n');
                    displaySemester(sem);
                } else {
                    while (getchar() != '\\n');
                    printf("Invalid semester input.\\n");
                }
                break;
            case 5:
                insertAfterName();
                break;
            case 6:
                deleteStudent(1);
                break;
            case 7:
                deleteStudent(2);
                break;
            case 8:
                searchStudent();
                break;
            case 9:
                freeList();
                printf("All dynamically allocated nodes freed. Exiting...\\n");
                break;
            default:
                printf("Invalid choice! Select between 1 and 9.\\n");
        }
    } while (choice != 9);

    return 0;
}
`;

export const C_SAMPLE_IO = `===== Student Record Management System (Singly Linked List) =====
1. Insert Student at Beginning
2. Insert Student at End
3. Display All Student Records
4. Display Students by Semester
5. Insert Student After a Given Name
6. Delete Student by USN
7. Delete Student by Name
8. Search Student
9. Exit
Enter your choice: 1
Enter USN: 1BG23CS001
Enter Student Name: Aarav Sharma
Enter Semester (1 to 8): 3
Enter Department: CSE
Success: Aarav Sharma (1BG23CS001) inserted at the beginning.

Enter your choice: 2
Enter USN: 1BG22IS042
Enter Student Name: Karthik Rao
Enter Semester (1 to 8): 5
Enter Department: ISE
Success: Karthik Rao (1BG22IS042) appended at the end.

Enter your choice: 3

USN            Name                   Semester   Department     
------------------------------------------------------------------
1BG23CS001     Aarav Sharma           3          CSE            
1BG22IS042     Karthik Rao            5          ISE            
------------------------------------------------------------------
Total Student Records: 2

Enter your choice: 6
Enter USN to delete: 1BG23CS001
Deleted: Aarav Sharma (1BG23CS001) from the linked list.

Enter your choice: 9
All dynamically allocated nodes freed. Exiting...`;

export const C_COMPLEXITY_TABLE = [
  { operation: 'createNode()', time: 'O(1)', space: 'O(1)', note: 'Single malloc() allocation' },
  { operation: 'insertBeginning()', time: 'O(1)', space: 'O(1)', note: 'Updates head pointer directly' },
  { operation: 'insertEnd()', time: 'O(n)', space: 'O(1)', note: 'Traverses from head to tail node' },
  { operation: 'display()', time: 'O(n)', space: 'O(1)', note: 'Visits each node once until NULL' },
  { operation: 'displaySemester()', time: 'O(n)', space: 'O(1)', note: 'Linear scan comparing semester' },
  { operation: 'insertAfterName()', time: 'O(n)', space: 'O(1)', note: 'Linear search + O(1) pointer rewire' },
  { operation: 'deleteStudent() by USN', time: 'O(n)', space: 'O(1)', note: 'Tracks prev & temp pointers, calls free()' },
  { operation: 'deleteStudent() by Name', time: 'O(n)', space: 'O(1)', note: 'Removes first matching node, calls free()' },
];
