# Enable Google Calendar Event Deletion

To ensure that deleting a project also deletes the associated Google Calendar events, we need to save the `calendar_event_id` when the task is created.

## ⚠️ Important Note
**This will only work for NEW projects created after you apply this fix.**
Existing projects do not have their Calendar Event IDs stored in the database, so the system cannot delete them from your calendar automatically.

---

## Step-by-Step n8n Workflow Update

### 1. Locate the "Create Calendar Event" Node
Find the node that creates the event in Google Calendar.

### 2. Add a "Supabase - Update Task" Node
We need to update the task row with the Google Calendar Event ID immediately after creating the event.

1.  **Add Node**: Search for "Supabase" and add a new node.
2.  **Connect**: Connect the output of **"Create Calendar Event"** to this new node.
3.  **Configure**:
    *   **Operation**: `Update`
    *   **Table**: `generated_tasks`
    *   **Match Condition**:
        *   Column: `id`
        *   Value: `{{ $('Supabase - Insert Task').item.json.id }}` (You need to reference the ID of the task we just inserted)
            *   *Note: This might require ensuring the "Supabase - Insert Task" node outputs the ID and it's passed through.*
    *   **Fields to Update**:
        *   `calendar_event_id`: `{{ $json.id }}` (This comes from the Google Calendar node output)

### Alternative (Simpler) Flow
If your flow is `Calculate` -> `Insert` -> `Calendar`, you might need to adjust how you pass the Task ID.

**Recommended Flow:**
1.  **Calculate Schedule Time**
2.  **Supabase - Insert Task** (Returns `id` of the new task)
3.  **Create Calendar Event** (Use `id` from previous node to keep track, returns `event_id`)
4.  **Supabase - Update Task** (Update row `id` with `calendar_event_id`)

### 3. Save Workflow
Save your changes in n8n.

---

## How it Works Now
1.  When you delete a project in the app:
2.  The app looks up all tasks for that project.
3.  It finds the `calendar_event_id` for each task.
4.  It calls Google Calendar API to delete those specific events.
5.  Finally, it deletes the project and tasks from the database.
