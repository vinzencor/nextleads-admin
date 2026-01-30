# ECRM Admin Dashboard

**Super Administrator Dashboard for E-CRM System**

A completely separate, secure admin application to monitor and manage all companies using your E-CRM platform.

---

## 🔐 **Security**

This is a **super admin only** application with hardcoded credentials for maximum security.

**Login Credentials:**
- **Email:** `rahulpradeepan77@gmail.com`
- **Password:** `Rahul123*`

⚠️ **IMPORTANT:** Only you have access to this dashboard. Do not share these credentials.

---

## 🚀 **Features**

### 1. **Secure Authentication**
- Hardcoded super admin credentials
- Session-based authentication
- Beautiful gradient login page

### 2. **Companies Management**
- View all companies using your E-CRM
- Search and filter companies
- Plan-based statistics (Starter, Growth, Business, Enterprise)
- Click on any company to view detailed dashboard

### 3. **Company Dashboard**
- **Company Information:**
  - Edit company details (name, email, phone, address)
  - Change plan type and staff limits
  - View trial end dates
  
- **Performance Metrics:**
  - Total leads and conversion rates
  - Total calls made
  - Staff count (managers vs staff)
  - Current plan details

- **Interactive Charts:**
  - Leads over time (7-day line chart)
  - Calls over time (7-day bar chart)
  - Real-time data visualization

- **Staff Performance Table:**
  - View all staff members
  - See leads assigned to each staff
  - Track calls made by each staff
  - Monitor join dates and roles

### 4. **Activity Log Terminal**
- **Real-time monitoring** of all system activity
- Terminal-style interface with color-coded events
- Filter by activity type:
  - Leads (blue)
  - Calls (green)
  - Users (purple)
  - System events (gray)
- Auto-scroll feature
- Timestamps for all events
- Company and user attribution

### 5. **Reporting & Export**
- **Download Reports** in CSV format
- Report includes:
  - Company overview
  - Staff performance metrics
  - Leads and calls statistics
  - Individual staff breakdown
- File naming: `{CompanyName}_report_{Date}.csv`

### 6. **Dark Mode**
- Full dark mode support
- Toggle between light and dark themes
- Persistent across sessions

---

## 📊 **What You Can Track**

### **Company Level:**
- Total companies on each plan
- Company growth over time
- Plan distribution
- Trial status

### **Per Company:**
- Lead generation and conversion
- Call activity and duration
- Staff productivity
- Revenue potential
- User engagement

### **Staff Level:**
- Leads assigned
- Calls made
- Performance metrics
- Activity history

### **System Wide:**
- All user actions
- Lead creation events
- Call logs
- User registrations
- Real-time activity stream

---

## 🛠️ **Technology Stack**

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS
- **Database:** Supabase (shared with E-CRM)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Date Handling:** date-fns

---

## 📁 **Project Structure**

```
ECRM-ADMIN/
├── src/
│   ├── pages/
│   │   ├── Login.tsx              # Secure login page
│   │   ├── Companies.tsx          # Companies list with stats
│   │   ├── CompanyDashboard.tsx   # Detailed company view
│   │   └── ActivityLog.tsx        # Real-time activity terminal
│   ├── lib/
│   │   └── supabase.ts            # Supabase client & types
│   ├── App.tsx                    # Main app component
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Global styles
├── .env                           # Environment variables
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 🚀 **Getting Started**

### **Installation**
```bash
cd ECRM-ADMIN
npm install
```

### **Development**
```bash
npm run dev
```
App runs on: **http://localhost:5177**

### **Build for Production**
```bash
npm run build
npm run preview
```

---

## 🎯 **Usage Guide**

### **1. Login**
1. Open http://localhost:5177
2. Enter credentials:
   - Email: `rahulpradeepan77@gmail.com`
   - Password: `Rahul123*`
3. Click "Login to Dashboard"

### **2. View Companies**
1. See all companies in a grid layout
2. View stats: Total, Starter, Growth, Business, Enterprise
3. Use search bar to find specific companies
4. Click on any company card to view details

### **3. Manage Company**
1. Click "Edit Company" button
2. Modify:
   - Company name, email, phone, address
   - Plan type (Starter/Growth/Business/Enterprise)
   - Max staff limit
3. Click "Save Changes"

### **4. Download Reports**
1. Open any company dashboard
2. Click "Download Report" button
3. CSV file downloads automatically
4. Open in Excel/Google Sheets

### **5. Monitor Activity**
1. Click "Activity Log" in header
2. See real-time events
3. Filter by type (All/Leads/Calls/Users)
4. Toggle auto-scroll on/off

---

## 🔒 **Security Features**

- ✅ Hardcoded credentials (no database auth)
- ✅ Session-based authentication
- ✅ Logout clears session
- ✅ No public API exposure
- ✅ **Uses Supabase SERVICE ROLE key** (bypasses RLS for full admin access)
- ✅ Separate from main E-CRM app
- ⚠️ **IMPORTANT:** Service role key gives full database access - keep this app secure!

---

## 📈 **Metrics You Can Track**

| Metric | Description |
|--------|-------------|
| **Total Companies** | Number of companies using E-CRM |
| **Plan Distribution** | Breakdown by Starter/Growth/Business/Enterprise |
| **Total Leads** | All leads across all companies |
| **Conversion Rate** | Percentage of leads converted |
| **Total Calls** | All calls made across platform |
| **Staff Count** | Total managers and staff |
| **Activity Stream** | Real-time event monitoring |

---

## 🎨 **UI Features**

- **Gradient backgrounds** for visual appeal
- **Responsive design** (mobile, tablet, desktop)
- **Hover effects** and smooth transitions
- **Color-coded** plan badges
- **Interactive charts** with tooltips
- **Terminal-style** activity log
- **Dark mode** support

---

## 📝 **Notes**

- This app is **completely separate** from the main E-CRM application
- It connects to the **same Supabase database** to read data
- **No modifications** are made to the main E-CRM codebase
- All data is **read-only** except for company edits
- Activity log uses **real-time subscriptions** for live updates

---

## 🆘 **Support**

For any issues or questions, contact the super admin at:
**rahulpradeepan77@gmail.com**

---

**© 2025 ECRM Admin Dashboard. All rights reserved.**

