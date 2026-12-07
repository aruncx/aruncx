/**
 * ARUN XAVIER PORTFOLIO - GOOGLE SHEETS & DRIVE SETUP
 * Run `setupDatabase()` once from the Apps Script editor to initialize
 * all 12 worksheets, headers, formatting, and initial verified records.
 * Run `createDriveFolders()` to create the Google Drive folder structure.
 */

const DB_NAME = 'ARUN_XAVIER_PORTFOLIO_DB';

const SHEET_SCHEMAS = {
  PROFILE: [
    'id', 'name', 'designation', 'department', 'institution', 'location',
    'tagline', 'alt_tagline', 'short_bio', 'full_bio', 'career_journey',
    'teaching_experience', 'teaching_philosophy', 'research_interests',
    'technical_interests', 'skills', 'tools', 'academic_contributions',
    'subjects_handled', 'lab_courses', 'profile_photo_url', 'cv_url',
    'years_experience', 'custom_stats_json', 'updated_at'
  ],
  PROJECTS: [
    'id', 'title', 'slug', 'category', 'short_description', 'detailed_description',
    'screenshot_url', 'technologies', 'key_features', 'status', 'live_url',
    'github_url', 'project_date', 'featured', 'published', 'sort_order',
    'created_at', 'updated_at'
  ],
  FDP_WORKSHOPS: [
    'id', 'title', 'institution', 'category', 'role', 'start_date', 'end_date',
    'duration', 'description', 'photo_url', 'certificate_url', 'external_url',
    'year', 'featured', 'published', 'created_at', 'updated_at'
  ],
  TEACHING_RESOURCES: [
    'id', 'title', 'subject_id', 'subject_code', 'subject_name', 'department',
    'semester', 'scheme', 'module_number', 'module_name', 'category',
    'description', 'drive_url', 'file_type', 'file_size', 'academic_year',
    'exam_type', 'exam_year', 'upload_date', 'downloads_count', 'featured',
    'published', 'created_at', 'updated_at'
  ],
  SUBJECTS: [
    'id', 'code', 'name', 'department', 'semester', 'scheme', 'credits',
    'description', 'syllabus_url', 'featured', 'published', 'created_at', 'updated_at'
  ],
  MODULES: [
    'id', 'subject_id', 'module_number', 'title', 'description', 'topics',
    'published', 'created_at', 'updated_at'
  ],
  PUBLICATIONS: [
    'id', 'title', 'category', 'authors', 'venue', 'year', 'doi', 'abstract',
    'publication_url', 'pdf_url', 'featured', 'published', 'created_at', 'updated_at'
  ],
  ACHIEVEMENTS: [
    'id', 'title', 'category', 'issuer', 'date', 'description', 'certificate_url',
    'external_url', 'featured', 'published', 'created_at', 'updated_at'
  ],
  BLOG: [
    'id', 'title', 'slug', 'category', 'cover_image_url', 'published_date',
    'short_description', 'content', 'tags', 'seo_title', 'seo_description',
    'reading_time', 'featured', 'published', 'created_at', 'updated_at'
  ],
  SOCIAL_LINKS: [
    'id', 'platform', 'label', 'url', 'icon', 'is_email', 'sort_order',
    'published', 'updated_at'
  ],
  SETTINGS: [
    'key', 'value', 'description', 'updated_at'
  ],
  ACTIVITY_LOGS: [
    'id', 'timestamp', 'actor', 'action', 'collection', 'record_id', 'summary'
  ]
};

function setupDatabase() {
  const folderInfo = createDriveFolders();
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create(DB_NAME);
  const now = new Date().toISOString();

  // Place the Google Sheet inside the same ARUN_XAVIER_PORTFOLIO_DRIVE folder
  try {
    const file = DriveApp.getFileById(ss.getId());
    const rootFolder = DriveApp.getFolderById(folderInfo.rootId);
    file.moveTo(rootFolder);
  } catch (e) {
    Logger.log('Note: Could not move spreadsheet into folder: ' + e.message);
  }

  Object.keys(SHEET_SCHEMAS).forEach(function(sheetName) {
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    const headers = SHEET_SCHEMAS[sheetName];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#0F172A')
        .setFontColor('#F8FAFC');
      sheet.setFrozenRows(1);
    }
  });

  // Seed PROFILE if empty
  const profileSheet = ss.getSheetByName('PROFILE');
  if (profileSheet.getLastRow() <= 1) {
    profileSheet.appendRow([
      'profile-main',
      'Arun Xavier',
      'Assistant Professor (Senior Grade)',
      'Electrical and Electronics Engineering',
      'Vidya Academy of Science and Technology (VAST)',
      'Thrissur, Kerala, India',
      'Teaching. Engineering. Research. Innovation.',
      'Bridging Engineering Education, Emerging Technologies and Real-World Innovation.',
      'Assistant Professor (Senior Grade) in Electrical & Electronics Engineering at Vidya Academy of Science and Technology (VAST), Thrissur, Kerala, with 11+ years of teaching experience.',
      'Arun Xavier is an Assistant Professor (Senior Grade) in the Department of Electrical and Electronics Engineering at Vidya Academy of Science and Technology (VAST), Thrissur, Kerala, India. With over 11 years of teaching experience, his work bridges core electrical engineering education with emerging technologies including Power Electronics, Battery Technology, Artificial Intelligence, Embedded Systems, and Educational Technology.',
      '',
      '11+ years of undergraduate and laboratory teaching experience in Electrical & Electronics Engineering.',
      '',
      JSON.stringify(['Power Electronics', 'Battery Technology', 'Artificial Intelligence']),
      JSON.stringify(['Electrical Engineering', 'Embedded Systems', 'Educational Technology', 'Web Development', 'Digital Innovation']),
      JSON.stringify([]),
      JSON.stringify([]),
      '',
      JSON.stringify([]),
      JSON.stringify([]),
      '',
      '',
      11,
      JSON.stringify({}),
      now
    ]);
  }

  // Seed SETTINGS if empty
  const settingsSheet = ss.getSheetByName('SETTINGS');
  if (settingsSheet.getLastRow() <= 1) {
    const defaultSettings = [
      ['site_title', 'Arun Xavier | Assistant Professor (EEE) & Technologist', 'Browser title and SEO title', now],
      ['academic_schemes', JSON.stringify(['2019 Scheme', '2024 Scheme']), 'Available academic schemes', now],
      ['departments', JSON.stringify(['EEE', 'ECE', 'CSE', 'ME', 'CE', 'AI & ML', 'MCA']), 'Supported departments', now],
      ['show_stats_projects', 'false', 'Show projects count on homepage (enable after publishing)', now],
      ['show_stats_fdps', 'false', 'Show FDPs count on homepage', now],
      ['show_stats_resources', 'false', 'Show resources count on homepage', now],
      ['show_stats_publications', 'false', 'Show publications count on homepage', now]
    ];
    defaultSettings.forEach(function(row) { settingsSheet.appendRow(row); });
  }

  // Seed SOCIAL_LINKS if empty
  const socialSheet = ss.getSheetByName('SOCIAL_LINKS');
  if (socialSheet.getLastRow() <= 1) {
    const defaultLinks = [
      ['soc-github', 'github', 'GitHub', 'https://github.com/aruncx', 'Github', false, 1, true, now],
      ['soc-linkedin', 'linkedin', 'LinkedIn', '', 'Linkedin', false, 2, false, now],
      ['soc-facebook', 'facebook', 'Facebook', '', 'Facebook', false, 3, false, now],
      ['soc-instagram', 'instagram', 'Instagram', '', 'Instagram', false, 4, false, now],
      ['soc-email', 'email', 'Email', '', 'Mail', true, 5, false, now]
    ];
    defaultLinks.forEach(function(row) { socialSheet.appendRow(row); });
  }

  // Seed initial draft PROJECTS if empty
  const projectsSheet = ss.getSheetByName('PROJECTS');
  if (projectsSheet.getLastRow() <= 1) {
    const draftProjects = [
      ['proj-ax-scanner', 'AX Scanner', 'ax-scanner', 'Chrome Extensions', 'Chrome extension for barcode scanning and KTU valuation/mark entry.', 'Chrome extension built to streamline barcode scanning and KTU valuation/mark entry workflows.', '', JSON.stringify(['JavaScript', 'Chrome Extension API']), JSON.stringify(['Barcode scanning', 'KTU valuation mark entry support']), 'Active', 'https://axbarcode.vercel.app/', '', '', true, false, 1, now, now],
      ['proj-vast-digital', 'VAST Digital', 'vast-digital', 'Web Applications', 'Student information and academic portal.', 'Web-based student information and academic portal.', '', JSON.stringify(['HTML', 'CSS', 'JavaScript']), JSON.stringify(['Student information access', 'Academic portal interface']), 'Active', 'https://aruncx.github.io/vastdigital/', '', '', true, false, 2, now, now],
      ['proj-solar-monitoring', 'Solar Monitoring System', 'solar-monitoring-system', 'Engineering Projects', 'College solar energy monitoring and analytics.', 'Solar energy monitoring and analytics system for institutional solar installations.', '', JSON.stringify(['IoT', 'Analytics']), JSON.stringify(['Solar energy monitoring', 'Performance analytics']), 'Active', '', '', '', false, false, 3, now, now],
      ['proj-ktu-autofiller', 'KTU Marks & Attendance Auto-Filler', 'ktu-marks-attendance-auto-filler', 'Automation', 'Chrome extension for automating academic data entry.', 'Chrome extension designed to automate KTU marks and attendance entry.', '', JSON.stringify(['JavaScript', 'Chrome Extension API']), JSON.stringify(['Automated marks entry', 'Automated attendance entry']), 'Active', '', 'https://github.com/aruncx/ktumarksfiller', '', true, false, 4, now, now],
      ['proj-number-jungle', 'Number Jungle', 'number-jungle', 'Educational Tools', 'Interactive mathematics learning game for children.', 'Interactive web-based mathematics learning game designed for children.', '', JSON.stringify(['HTML', 'CSS', 'JavaScript']), JSON.stringify(['Interactive math challenges', 'Kid-friendly interface']), 'Active', 'https://aruncx.github.io/mathgame/', '', '', false, false, 5, now, now],
      ['proj-spoken-tutorial', 'Spoken Tutorial Portal', 'spoken-tutorial-portal', 'Educational Tools', 'Online examination portal.', 'Online examination portal developed for Spoken Tutorial assessments.', '', JSON.stringify(['Web Technologies']), JSON.stringify(['Online examination workflow']), 'Active', 'https://aruncx.github.io/vast_spoken_tutorial/', '', '', false, false, 6, now, now],
      ['proj-series-exam', 'Series Exam Analysis', 'series-exam-analysis', 'Educational Tools', 'Academic marks analysis and visualization system.', 'System for analyzing and visualizing internal series examination marks.', '', JSON.stringify(['Web Technologies', 'Data Visualization']), JSON.stringify(['Marks analysis', 'Visual reporting']), 'Active', '', '', '', false, false, 7, now, now]
    ];
    draftProjects.forEach(function(row) { projectsSheet.appendRow(row); });
  }

  Logger.log('Database setup complete. Spreadsheet ID: ' + ss.getId());
  Logger.log('Unified Drive Folder URL: https://drive.google.com/drive/folders/' + folderInfo.rootId);
}

function createDriveFolders() {
  const rootName = 'ARUN_XAVIER_PORTFOLIO_DRIVE';
  const folders = DriveApp.getFoldersByName(rootName);
  const root = folders.hasNext() ? folders.next() : DriveApp.createFolder(rootName);

  const subFolders = [
    'Teaching_Notes',
    'Question_Papers',
    'Lab_Manuals',
    'Presentations',
    'Certificates',
    'Project_Screenshots',
    'Profile_Photos'
  ];

  const result = { rootId: root.getId(), subFolders: {} };
  subFolders.forEach(function(name) {
    const existing = root.getFoldersByName(name);
    const folder = existing.hasNext() ? existing.next() : root.createFolder(name);
    result.subFolders[name] = folder.getId();
  });

  Logger.log(JSON.stringify(result, null, 2));
  return result;
}
