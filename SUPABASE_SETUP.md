
# Supabase Setup for FocusAgent

To enable the "Store to Database" feature, follow these steps:

1.  **Create a Supabase Project**
    - Go to [Supabase](https://supabase.com/) and create a new project.

2.  **Run the Database Schema**
    - Go to the **SQL Editor** in your Supabase dashboard.
    - Copy the contents of the `supabase_schema.sql` file (located in the root of this project).
    - Paste it into the SQL Editor and run it. This will create the necessary tables (`memories`, `rules`, `user_stats`).

3.  **Get Credentials**
    - Go to **Project Settings** -> **API**.
    - Copy the **Project URL** and **anon public key**.

4.  **Configure Environment Variables**
    - Create a file named `.env.local` in the root of this project (if it doesn't exist).
    - Add the following lines, replacing the placeholders with your actual credentials:

    ```env
    VITE_SUPABASE_URL=your_project_url_here
    VITE_SUPABASE_ANON_KEY=your_anon_key_here
    ```

5.  **Restart the App**
    - If the app is running, restart it to load the new environment variables.

## Using the Feature
- Go to **Settings** -> **Account & Data**.
- You will see a "Cloud Sync" section.
- Click **Save to Cloud** to persist your current Memories, Rules, and Stats.
- Click **Load from Cloud** to restore them.
