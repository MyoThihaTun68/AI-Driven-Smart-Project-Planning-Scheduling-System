
# n8n Workflow Setup for AI Project Planner

This guide will help you set up the n8n workflow that processes project submissions, generates tasks using Gemini AI, and schedules them in Google Calendar.

## Overview

The workflow does the following:
1. **Receives project submission** from the Focus Agent app via webhook
2. **Processes with Gemini AI** to generate task list and schedule
3. **Stores tasks** in Supabase database
4. **Creates calendar events** in Google Calendar
5. **Updates project status** to completed

## Prerequisites

- n8n instance (cloud or self-hosted)
- Supabase account with database set up
- Google Calendar API access
- Gemini API key

## Step 1: Create n8n Workflow

### 1.1 Create New Workflow
1. Log in to your n8n instance
2. Click **"New Workflow"**
3. Name it: **"AI Project Task Generator"**

### 1.2 Add Webhook Trigger
1. Add **Webhook** node
2. Set **HTTP Method**: POST
3. Set **Path**: `/project-task-generator`
4. Copy the **Production URL** (you'll need this later)

## Step 2: Configure Workflow Nodes

### Node 1: Webhook (Trigger)
```
Type: Webhook
Method: POST
Path: /project-task-generator
```

### Node 2: Gemini AI - Generate Tasks
```
Type: HTTP Request
Method: POST
URL: https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
Authentication: None (use API key in body)

Headers:
  Content-Type: application/json

Body (JSON):
{
  "contents": [{
    "parts": [{
      "text": "Analyze this project and generate a detailed task list with time estimates. Project: {{ $json.title }}\n\nDescription: {{ $json.description }}\n\nFor each task, provide:\n1. Task title\n2. Detailed description\n3. Estimated duration in minutes\n4. Priority (low/medium/high)\n5. Dependencies (if any)\n\nFormat your response as a JSON array of tasks."
    }]
  }],
  "generationConfig": {
    "temperature": 0.7,
    "topK": 40,
    "topP": 0.95,
    "maxOutputTokens": 2048
  }
}

Query Parameters:
  key: YOUR_GEMINI_API_KEY
```

### Node 3: Code - Parse AI Response
```
Type: Code
Language: JavaScript

Code:
const aiResponse = $input.first().json;
const textContent = aiResponse.candidates[0].content.parts[0].text;

// Extract JSON from response (AI might wrap it in markdown)
const jsonMatch = textContent.match(/\[[\s\S]*\]/);
const tasks = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

// Add project_id to each task
const projectId = $('Webhook').first().json.project_id;
const tasksWithProjectId = tasks.map(task => ({
  ...task,
  project_id: projectId,
  status: 'pending'
}));

return tasksWithProjectId.map(task => ({ json: task }));
```

### Node 4: Supabase - Insert Tasks
```
Type: Supabase
Operation: Insert
Table: generated_tasks

Fields to Send:
  project_id: {{ $json.project_id }}
  title: {{ $json.title }}
  description: {{ $json.description }}
  estimated_duration: {{ $json.estimated_duration }}
  priority: {{ $json.priority }}
  dependencies: {{ $json.dependencies }}
  status: pending
```

### Node 5: Google Calendar - Create Events
```
Type: Google Calendar
Operation: Create Event
Calendar: Primary

Event Details:
  Summary: {{ $json.title }}
  Description: {{ $json.description }}
  Start: (Calculate based on current schedule)
  End: (Start + estimated_duration)
  
Note: You may want to add logic to schedule tasks intelligently
```

### Node 6: Supabase - Update Project Status
```
Type: Supabase
Operation: Update
Table: project_submissions

Filter:
  id: {{ $('Webhook').first().json.project_id }}

Fields to Update:
  status: completed
  processed_at: {{ $now }}
```

## Step 3: Configure Supabase Connection

1. In n8n, go to **Credentials**
2. Add **Supabase** credential
3. Enter:
   - **Host**: Your Supabase project URL
   - **Service Role Key**: From Supabase settings

## Step 4: Configure Google Calendar Connection

1. In n8n, add **Google Calendar** credential
2. Follow OAuth flow to connect your Google account
3. Grant calendar permissions

## Step 5: Get Webhook URL

1. Activate your workflow
2. Copy the **Production Webhook URL**
3. It should look like: `https://your-n8n-instance.com/webhook/project-task-generator`

## Step 6: Update Focus Agent .env

Add to your `.env.local`:
```env
VITE_N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/project-task-generator
```

## Step 7: Run Database Migration

Execute the SQL in `supabase_n8n_schema.sql` in your Supabase SQL Editor to create the required tables.

## Testing the Workflow

1. Go to **AI Projects** page in Focus Agent
2. Submit a test project:
   - Title: "Build a Website"
   - Description: "Create a portfolio website with React, including home page, about page, and contact form"
3. Check n8n workflow execution
4. Verify tasks appear in the app
5. Check Google Calendar for scheduled events

## Workflow Diagram

```
Webhook (Project Submission)
    ↓
Gemini AI (Generate Tasks)
    ↓
Parse AI Response
    ↓
Insert Tasks to Supabase
    ↓
Create Google Calendar Events
    ↓
Update Project Status
```

## Advanced Features (Optional)

### Smart Scheduling
Add a node to analyze user's existing calendar and find optimal time slots for tasks.

### Priority-Based Scheduling
Schedule high-priority tasks during peak productivity hours.

### Dependency Management
Ensure dependent tasks are scheduled after their prerequisites.

### Notifications
Add email/Slack notifications when tasks are generated.

## Troubleshooting

### Webhook not receiving data
- Check that the URL is correct in `.env.local`
- Verify workflow is activated
- Check n8n logs for errors

### AI not generating tasks
- Verify Gemini API key is correct
- Check API quota limits
- Review the prompt in the HTTP Request node

### Tasks not appearing in app
- Check Supabase connection
- Verify table names match
- Check browser console for errors

### Calendar events not created
- Verify Google Calendar OAuth is connected
- Check calendar permissions
- Ensure date/time format is correct

## Support

For issues:
1. Check n8n workflow execution logs
2. Review Supabase database logs
3. Check browser console in Focus Agent
4. Verify all API keys and credentials are correct
