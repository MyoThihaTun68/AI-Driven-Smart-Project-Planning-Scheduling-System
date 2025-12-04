# 🤖 AI-Driven Smart Project Planning & Scheduling System

An intelligent task management and scheduling system that combines AI-powered task generation with smart scheduling capabilities. Automatically breaks down projects into actionable tasks, schedules them based on user-defined rules, and syncs to Google Calendar.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18.3.1-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-3178c6.svg)

---

## ✨ Features

### 🎯 AI Project Planner
- **Intelligent Task Breakdown**: Automatically generates 5 actionable tasks per day
- **Duration-Aware**: Adapts to project length (1 day to 30+ days)
- **Priority Assignment**: Smart distribution of high, medium, and low priority tasks
- **Dependency Tracking**: Manages task dependencies automatically

### 📅 Smart Scheduling
- **Rule-Based Scheduling**: Respects user-defined constraints
  - Day restrictions (e.g., "No tasks on Sunday")
  - Time restrictions (e.g., "No tasks after 8 PM")
  - Fixed-time events (e.g., "Coffee break at 8:30 AM")
- **Timezone-Aware**: Handles Myanmar timezone (UTC+6:30) with proper conversion
- **Working Hours**: Enforces 9 AM - 6 PM schedule (configurable)
- **Smart Breaks**: Automatic 15-minute breaks between tasks

### 🔗 Google Calendar Integration
- **Automatic Sync**: Tasks synced to Google Calendar in real-time
- **Multi-User Support**: Each user has their own calendar
- **Event Details**: Includes priority, duration, and descriptions
- **Reminders**: Email (30 min) and popup (15 min) notifications

### ⚙️ Personal Rules Engine
- Create custom scheduling rules
- Enable/disable rules on the fly
- Delete unwanted rules
- Real-time rule application

### 🧠 Memory Management
- Store important project context
- AI uses memories for personalized planning
- Easy add/delete functionality

### 📊 Task Management
- View all generated tasks
- Mark tasks as complete or skip
- Track calendar sync status
- Priority-based filtering

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend                            │
│              (TypeScript + Tailwind CSS)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  Supabase Backend                            │
│        (PostgreSQL + Auth + Real-time)                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   N8N Workflow                               │
│  AI Task Generator → AI Scheduler → Calendar Sync            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              External Services                               │
│   Google Calendar | Gemini AI | OAuth 2.0                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Tech Stack

### Frontend
- **React** 18.3.1 - UI framework
- **TypeScript** 5.6.2 - Type safety
- **Vite** 5.4.10 - Build tool
- **Tailwind CSS** 3.4.15 - Styling
- **Lucide React** - Icons

### Backend
- **Supabase** - Database & Auth
- **n8n** - Workflow automation
- **PostgreSQL** - Data storage

### AI & APIs
- **Google Gemini 2.0 Flash Lite** - Task generation & scheduling
- **Google Calendar API** - Calendar integration
- **Google OAuth 2.0** - Authentication

---

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- n8n account (Cloud or self-hosted)
- Google Cloud project with Calendar API enabled

### 1. Clone the Repository
```bash
git clone https://github.com/MyoThihaTun68/AI-Driven-Smart-Project-Planning-Scheduling-System.git
cd AI-Driven-Smart-Project-Planning-Scheduling-System
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_N8N_WEBHOOK_URL=your_n8n_webhook_url
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### 4. Database Setup
Run the SQL schema in your Supabase project:

```sql
-- See TECHNICAL_REPORT.md for complete schema
-- Tables: users, project_submissions, generated_tasks, rules, memories, user_google_tokens
```

### 5. N8N Workflow Setup
1. Import `n8n_workflow_complete_fixed.json` into your n8n instance
2. Configure credentials:
   - Supabase API
   - Google Gemini API
   - Google OAuth 2.0
3. Update webhook URL in frontend `.env`

### 6. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:5173`

---

## 🎮 Usage

### 1. **Login**
- Click "Login with Google"
- Grant calendar permissions

### 2. **Connect Google Calendar**
- Go to Integrations page
- Click "Connect Google Calendar"
- Authorize access

### 3. **Create Scheduling Rules**
- Navigate to "Personal Rules Engine"
- Add rules like:
  - "Don't add any task in Sunday"
  - "No tasks after 8 PM"
  - "Coffee break at 8:30 AM every morning"

### 4. **Submit a Project**
- Go to "AI Projects" page
- Enter project title
- Select start date and duration
- Optional: Attach project document
- Click "Generate Tasks & Schedule"

### 5. **View Results**
- Tasks appear in "My Tasks" page
- Check Google Calendar for synced events
- Mark tasks as complete or skip

---

## 📖 Documentation

- **[Technical Report](TECHNICAL_REPORT.md)** - Complete system documentation
- **[AI Scheduler Guide](AI_SCHEDULER_WITH_FIXED_TIME_EVENTS.txt)** - Scheduling system details
- **[Task Generation Guide](TASK_GENERATION_DURATION_AWARE.md)** - Task generation logic

---

## 🔧 Configuration

### Working Hours
Default: 9 AM - 6 PM (Myanmar time)

To change, update AI Scheduler system message in n8n:
```
const START_HOUR = 9;  // 9 AM
const END_HOUR = 18;   // 6 PM
```

### Tasks Per Day
Default: 5 tasks per day

To change, update Task Generator system message in n8n:
```
Max tasks = Valid days × 5
```

### Timezone
Default: Asia/Yangon (UTC+6:30)

To change, update:
1. Frontend: Calendar timezone
2. N8N: TIMEZONE_OFFSET_HOURS variable

---

## 🧪 Testing

### Run Tests
```bash
npm run test
```

### Test Scenarios
1. **1-Day Project**: Should generate 5 tasks
2. **3-Day Project with Sunday Rule**: Should skip Sunday
3. **Fixed-Time Events**: Coffee break at exact time
4. **Multi-User**: Each user sees only their data

---

## 🚢 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy dist/ folder
```

### Environment Variables
Set in hosting platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_N8N_WEBHOOK_URL`
- `VITE_GOOGLE_CLIENT_ID`

### Backend
- **Supabase**: Already hosted
- **n8n**: Cloud instance or self-hosted

---

## 📊 Performance

- **Initial Load**: < 2 seconds
- **Task Generation**: 3-5 seconds
- **Scheduling**: 2-4 seconds
- **Calendar Sync**: 0.5s per task
- **Total Workflow**: 10-15 seconds for 15 tasks

---

## 🔒 Security

- ✅ OAuth 2.0 authentication
- ✅ Row Level Security (RLS) on all tables
- ✅ Encrypted data at rest
- ✅ HTTPS everywhere
- ✅ Secure token management
- ✅ No sensitive data in frontend

---

## 💰 Cost Estimate

### Development (Free Tier)
- Supabase: Free
- n8n: Free trial
- Gemini API: Free quota
- Hosting: Free tier

### Production (Monthly)
- Supabase: $0-25
- n8n: $20-50
- Gemini API: ~$10
- Hosting: Free
- **Total: $20-85/month**

---

## 🗺️ Roadmap

### Phase 1 (Q1 2026)
- [ ] Multi-timezone support
- [ ] Calendar conflict detection
- [ ] Task dependencies visualization
- [ ] Mobile app (React Native)

### Phase 2 (Q2 2026)
- [ ] Team collaboration
- [ ] Advanced analytics
- [ ] Custom AI models
- [ ] Slack/Trello integration

### Phase 3 (Q3 2026)
- [ ] Voice input
- [ ] Smart suggestions
- [ ] PDF reports
- [ ] Custom dashboards

---

## 🐛 Known Issues

1. **Sunday Scheduling**: Fixed in v1.0
2. **Fixed-Time Events**: Implemented in v1.0
3. **Timezone**: Currently optimized for Myanmar (UTC+6:30)

See [TECHNICAL_REPORT.md](TECHNICAL_REPORT.md) for details.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Myo Thiha Tun**
- GitHub: [@MyoThihaTun68](https://github.com/MyoThihaTun68)
- Email: myothihatun004@gmail.com

---

## 🙏 Acknowledgments

- **Google Gemini AI** - For intelligent task generation
- **Supabase** - For backend infrastructure
- **n8n** - For workflow automation
- **React Team** - For the amazing framework
- **Tailwind CSS** - For beautiful styling

---

## 📸 Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### AI Project Planner
![Project Planner](screenshots/project-planner.png)

### Task Scheduling
![Scheduling](screenshots/scheduling.png)

### Google Calendar Sync
![Calendar](screenshots/calendar.png)

---

## 🔗 Links

- **Live Demo**: [Coming Soon]
- **Documentation**: [TECHNICAL_REPORT.md](TECHNICAL_REPORT.md)
- **Issues**: [GitHub Issues](https://github.com/MyoThihaTun68/AI-Driven-Smart-Project-Planning-Scheduling-System/issues)
- **Discussions**: [GitHub Discussions](https://github.com/MyoThihaTun68/AI-Driven-Smart-Project-Planning-Scheduling-System/discussions)

---

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=MyoThihaTun68/AI-Driven-Smart-Project-Planning-Scheduling-System&type=Date)](https://star-history.com/#MyoThihaTun68/AI-Driven-Smart-Project-Planning-Scheduling-System&Date)

---

**Made with ❤️ by Myo Thiha Tun**

*If you find this project helpful, please consider giving it a ⭐!*
