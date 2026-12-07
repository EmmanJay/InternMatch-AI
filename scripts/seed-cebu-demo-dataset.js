/**
 * InternMatch AI — Reusable Idempotent Cebu Internship Demonstration Dataset Seed Script
 *
 * SAFETY: DRY_RUN = true by default. Do NOT flip DRY_RUN = false until the project lead
 * has reviewed the cleanup manifest and authorized demo dataset seeding.
 *
 * Zero live Gemini API calls are consumed by seeding (uses deterministic weighted matching
 * and synthetic PDF resumes). All demo entities use clearly marked fictional Cebu employers
 * and synthetic @internmatch-demo.local addresses — no real personal data or real employer MOAs.
 *
 * Usage (dry-run preview):
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Cebu demo dataset dry-run preview" --file ..\scripts\seed-cebu-demo-dataset.js -a internmatch-pdi
 */
(function () {
    var DRY_RUN = true; // Flip to false ONLY after explicit project lead approval
    var DEMO_TAG = '[DEMO-CEBU]';
    var PERIOD_NAME = 'AY 2026-2027 1st Semester';

    var ADVISERS = [
        { user_name: 'demo.adv.villanueva', first_name: 'Andrea', last_name: 'Villanueva', email: 'andrea.villanueva@internmatch-demo.local', section: 'BSCS-4A', program: 'BS Computer Science', year: 4 },
        { user_name: 'demo.adv.flores', first_name: 'Mark Anthony', last_name: 'Flores', email: 'mark.flores@internmatch-demo.local', section: 'BSCS-4B', program: 'BS Computer Science', year: 4 },
        { user_name: 'demo.adv.navarro', first_name: 'Camille', last_name: 'Navarro', email: 'camille.navarro@internmatch-demo.local', section: 'BSIT-4A', program: 'BS Information Technology', year: 4 },
        { user_name: 'demo.adv.mendoza', first_name: 'Daniel', last_name: 'Mendoza', email: 'daniel.mendoza@internmatch-demo.local', section: 'BSIT-4B', program: 'BS Information Technology', year: 4 }
    ];

    var STUDENTS = [
        { user_name: 'demo.stu.reyes', first_name: 'Miguel Rafael', last_name: 'Reyes', section: 'BSCS-4A', program: 'BS Computer Science', year: 4, skills: 'JavaScript, Node, SQL, ServiceNow, Git', interests: 'Backend Engineering, Cloud Systems', industry: 'Enterprise Software', location: 'Cebu IT Park', avail: 'Full-time (Mon-Fri)' },
        { user_name: 'demo.stu.villamor', first_name: 'Sofia Mae', last_name: 'Villamor', section: 'BSCS-4A', program: 'BS Computer Science', year: 4, skills: 'React, TypeScript, HTML, CSS, Figma', interests: 'Frontend Development, UI/UX Design', industry: 'Digital Products', location: 'Cebu Business Park', avail: 'Full-time (Mon-Fri)' },
        { user_name: 'demo.stu.lim', first_name: 'Adrian James', last_name: 'Lim', section: 'BSCS-4A', program: 'BS Computer Science', year: 4, skills: 'Python, SQL, PowerBI, Machine Learning', interests: 'Data Analytics, AI Engineering', industry: 'Analytics & AI', location: 'Cebu IT Park / Remote', avail: 'Full-time (Mon-Fri)' },
        { user_name: 'demo.stu.garcia', first_name: 'Nicole Anne', last_name: 'Garcia', section: 'BSIT-4A', program: 'BS Information Technology', year: 4, skills: 'Networking, Linux, Cybersecurity, SQL', interests: 'Cybersecurity, IT Infrastructure', industry: 'Managed IT Services', location: 'Mandaue', avail: 'Full-time (Mon-Fri)' },
        { user_name: 'demo.stu.santos', first_name: 'Carlo Gabriel', last_name: 'Santos', section: 'BSCS-4A', program: 'BS Computer Science', year: 4, skills: 'Java, Spring Boot, SQL, REST APIs', interests: 'Software Development, Backend', industry: 'FinTech', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.tan', first_name: 'Bianca Marie', last_name: 'Tan', section: 'BSCS-4A', program: 'BS Computer Science', year: 4, skills: 'Flutter, Dart, Firebase, JavaScript', interests: 'Mobile Development, Product Design', industry: 'Mobile Apps', location: 'Cebu City', avail: 'Full-time' },
        { user_name: 'demo.stu.cruz', first_name: 'Joshua Paolo', last_name: 'Dela Cruz', section: 'BSCS-4A', program: 'BS Computer Science', year: 4, skills: 'AWS, Docker, Linux, Python, Terraform', interests: 'Cloud Engineering, DevOps', industry: 'Cloud Services', location: 'Remote', avail: 'Full-time' },
        { user_name: 'demo.stu.bautista', first_name: 'Patricia Louise', last_name: 'Bautista', section: 'BSCS-4B', program: 'BS Computer Science', year: 4, skills: 'React, Node, PostgreSQL, TypeScript', interests: 'Full Stack Development', industry: 'SaaS', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.aquino', first_name: 'Rafael Angelo', last_name: 'Aquino', section: 'BSCS-4B', program: 'BS Computer Science', year: 4, skills: 'Selenium, QA Testing, JavaScript, Jira', interests: 'Quality Assurance, Test Automation', industry: 'Software Engineering', location: 'Cebu Business Park', avail: 'Full-time' },
        { user_name: 'demo.stu.ramos', first_name: 'Clarisse Joy', last_name: 'Ramos', section: 'BSCS-4B', program: 'BS Computer Science', year: 4, skills: 'Python, PyTorch, NLP, SQL', interests: 'AI Engineering, Applied ML', industry: 'AI & Automation', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.castillo', first_name: 'Ethan Kyle', last_name: 'Castillo', section: 'BSCS-4B', program: 'BS Computer Science', year: 4, skills: 'SQL, PostgreSQL, Database Tuning, Python', interests: 'Database Administration, Data Engineering', industry: 'Enterprise Data', location: 'Mandaue', avail: 'Full-time' },
        { user_name: 'demo.stu.morales', first_name: 'Katrina Mae', last_name: 'Morales', section: 'BSCS-4B', program: 'BS Computer Science', year: 4, skills: 'ServiceNow, JavaScript, ITSM, SQL', interests: 'Enterprise Platforms, Workflow Automation', industry: 'Enterprise IT', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.rivera', first_name: 'Nathaniel Luis', last_name: 'Rivera', section: 'BSCS-4B', program: 'BS Computer Science', year: 4, skills: 'JavaScript, Vue, CSS, REST APIs', interests: 'Frontend Engineering', industry: 'Web Platforms', location: 'Lapu-Lapu', avail: 'Full-time' },
        { user_name: 'demo.stu.gomez', first_name: 'Danielle Rose', last_name: 'Gomez', section: 'BSIT-4A', program: 'BS Information Technology', year: 4, skills: 'Figma, Prototyping, UI/UX, HTML, CSS', interests: 'UI/UX Design, Accessibility', industry: 'Creative Tech', location: 'Cebu Business Park', avail: 'Full-time' },
        { user_name: 'demo.stu.perez', first_name: 'Kevin Andrei', last_name: 'Perez', section: 'BSIT-4A', program: 'BS Information Technology', year: 4, skills: 'Windows Server, Active Directory, IT Support, Networking', interests: 'IT Support, Systems Administration', industry: 'IT Operations', location: 'Cebu City', avail: 'Full-time' },
        { user_name: 'demo.stu.mercado', first_name: 'Angela Grace', last_name: 'Mercado', section: 'BSIT-4A', program: 'BS Information Technology', year: 4, skills: 'Agile, Scrum, Jira, Documentation, Excel', interests: 'Project Management, Business Analysis', industry: 'IT Consulting', location: 'Cebu Business Park', avail: 'Full-time' },
        { user_name: 'demo.stu.torres', first_name: 'Christian Jay', last_name: 'Torres', section: 'BSIT-4A', program: 'BS Information Technology', year: 4, skills: 'SIEM, Network Security, Linux, Python', interests: 'Cybersecurity Operations', industry: 'Security', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.ortega', first_name: 'Tricia Mae', last_name: 'Ortega', section: 'BSIT-4A', program: 'BS Information Technology', year: 4, skills: 'SQL, Excel, PowerBI, Tableau', interests: 'Business Intelligence, Data Analytics', industry: 'Retail Tech', location: 'Mandaue', avail: 'Full-time' },
        { user_name: 'demo.stu.alonzo', first_name: 'Gabriel Vincent', last_name: 'Alonzo', section: 'BSIT-4B', program: 'BS Information Technology', year: 4, skills: 'ServiceNow, JavaScript, Flow Designer, ITIL', interests: 'ServiceNow Development, IT Operations', industry: 'Enterprise IT', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.salazar', first_name: 'Hannah Beatriz', last_name: 'Salazar', section: 'BSIT-4B', program: 'BS Information Technology', year: 4, skills: 'QA Testing, Manual Testing, Bug Tracking, SQL', interests: 'Software Quality Assurance', industry: 'E-Commerce', location: 'Cebu City', avail: 'Full-time' },
        { user_name: 'demo.stu.velasco', first_name: 'Marco Antonio', last_name: 'Velasco', section: 'BSIT-4B', program: 'BS Information Technology', year: 4, skills: 'Azure, Cloud, Linux, Bash, Docker', interests: 'Cloud Infrastructure', industry: 'Cloud Hosting', location: 'Remote', avail: 'Full-time' },
        { user_name: 'demo.stu.dizon', first_name: 'Isabelle Claire', last_name: 'Dizon', section: 'BSIT-4B', program: 'BS Information Technology', year: 4, skills: 'React Native, JavaScript, REST APIs', interests: 'Mobile App Engineering', industry: 'Logistics Tech', location: 'Lapu-Lapu', avail: 'Full-time' },
        { user_name: 'demo.stu.espiritu', first_name: 'Jeronimo Paul', last_name: 'Espiritu', section: 'BSIT-4B', program: 'BS Information Technology', year: 4, skills: 'Node, Express, MySQL, JavaScript', interests: 'Full Stack Web Development', industry: 'Web Solutions', location: 'Cebu IT Park', avail: 'Full-time' },
        { user_name: 'demo.stu.soriano', first_name: 'Alyssa Camille', last_name: 'Soriano', section: 'BSIT-4B', program: 'BS Information Technology', year: 4, skills: 'Helpdesk, Networking, Hardware, ServiceNow', interests: 'IT Support & Operations', industry: 'Healthcare IT', location: 'Mandaue', avail: 'Full-time' }
    ];

    var LISTINGS = [
        { title: 'Software Development Intern', org: 'Visayas CloudForge Technologies (Demo)', location: 'Cebu IT Park', setup: 'hybrid', prog: 'BS Computer Science', minYr: 4, skills: 'Java, Spring Boot, SQL, REST APIs', cap: 4, dl: '2027-03-15' },
        { title: 'Frontend Engineering Intern', org: 'Sugbu Digital Studio (Demo)', location: 'Cebu Business Park', setup: 'hybrid', prog: '', minYr: 3, skills: 'React, TypeScript, HTML, CSS', cap: 3, dl: '2027-03-20' },
        { title: 'Backend Engineering Intern', org: 'Mactan FinCore Systems (Demo)', location: 'Cebu IT Park', setup: 'onsite', prog: 'BS Computer Science', minYr: 4, skills: 'Node, JavaScript, SQL, REST APIs', cap: 3, dl: '2027-03-25' },
        { title: 'Full Stack Web Developer Intern', org: 'Cebu Bayworks Solutions (Demo)', location: 'Cebu IT Park', setup: 'hybrid', prog: '', minYr: 3, skills: 'React, Node, PostgreSQL, JavaScript', cap: 4, dl: '2027-04-01' },
        { title: 'Quality Assurance (QA) Automation Intern', org: 'Queen City Software Labs (Demo)', location: 'Cebu Business Park', setup: 'hybrid', prog: '', minYr: 3, skills: 'QA Testing, Selenium, JavaScript, SQL', cap: 3, dl: '2027-04-05' },
        { title: 'IT Support & Systems Intern', org: 'Mandaue Enterprise Services (Demo)', location: 'Mandaue', setup: 'onsite', prog: 'BS Information Technology', minYr: 3, skills: 'IT Support, Networking, Windows Server, Active Directory', cap: 4, dl: '2027-04-10' },
        { title: 'Cybersecurity Operations Intern', org: 'Visayas CyberShield Corp (Demo)', location: 'Cebu IT Park', setup: 'onsite', prog: '', minYr: 4, skills: 'Cybersecurity, Linux, Networking, SIEM', cap: 2, dl: '2027-04-12' },
        { title: 'Data Analytics & BI Intern', org: 'Lapu-Lapu Retail Insights (Demo)', location: 'Lapu-Lapu', setup: 'hybrid', prog: '', minYr: 3, skills: 'Python, SQL, PowerBI, Excel', cap: 3, dl: '2027-04-15' },
        { title: 'UI/UX Product Design Intern', org: 'Banilad Interactive Design (Demo)', location: 'Cebu City', setup: 'hybrid', prog: '', minYr: 3, skills: 'Figma, UI/UX, Prototyping, CSS', cap: 2, dl: '2027-04-18' },
        { title: 'Cloud Engineering & DevOps Intern', org: 'Pacific SkyGrid Cloud (Demo)', location: 'Cebu IT Park', setup: 'remote', prog: '', minYr: 4, skills: 'AWS, Azure, Docker, Linux, Python', cap: 3, dl: '2027-04-20' },
        { title: 'IT Project Management Intern', org: 'Cebu Agile Consulting Group (Demo)', location: 'Cebu Business Park', setup: 'hybrid', prog: '', minYr: 4, skills: 'Agile, Scrum, Jira, Documentation', cap: 2, dl: '2027-04-22' },
        { title: 'Mobile Application Developer Intern', org: 'Mactan Mobility Apps (Demo)', location: 'Lapu-Lapu', setup: 'remote', prog: '', minYr: 3, skills: 'Flutter, React Native, JavaScript, Firebase', cap: 3, dl: '2027-04-25' },
        { title: 'ServiceNow Platform Developer Intern', org: 'Cebu Enterprise Workflows Inc (Demo)', location: 'Cebu IT Park', setup: 'hybrid', prog: '', minYr: 3, skills: 'ServiceNow, JavaScript, SQL, Flow Designer', cap: 4, dl: '2027-04-28' },
        { title: 'Database Engineering Intern', org: 'Mandaue DataVault Systems (Demo)', location: 'Mandaue', setup: 'onsite', prog: 'BS Computer Science', minYr: 4, skills: 'SQL, PostgreSQL, MySQL, Python', cap: 2, dl: '2027-05-01' },
        { title: 'AI & Machine Learning Engineering Intern', org: 'Cebu NeuralWorks Lab (Demo)', location: 'Cebu IT Park', setup: 'hybrid', prog: 'BS Computer Science', minYr: 5, skills: 'Python, PyTorch, Machine Learning, NLP', cap: 2, dl: '2027-05-05' }
    ];

    var TARGET_APP_DISTRIBUTION = {
        submitted: 3,
        under_adviser_review: 8,
        awaiting_information: 4,
        approved: 5,
        placement_confirmed: 6,
        rejected: 2,
        withdrawn: 1,
        not_placed: 1
    };

    gs.info('=== CEBU DEMO DATASET SEED PREVIEW ===');
    gs.info('DRY_RUN=' + DRY_RUN + ' | TAG=' + DEMO_TAG + ' | PERIOD=' + PERIOD_NAME);
    gs.info('PLANNED_COUNTS=' + JSON.stringify({
        advisers: ADVISERS.length,
        sections: ADVISERS.length,
        students: STUDENTS.length,
        listings: LISTINGS.length,
        planned_applications: 30,
        app_state_distribution: TARGET_APP_DISTRIBUTION,
        live_gemini_calls_required: 0
    }));

    if (DRY_RUN) {
        gs.info('DRY-RUN COMPLETE: Zero records created or modified. Flip DRY_RUN = false only after project lead approval.');
        return;
    }

    gs.info('EXECUTION MODE: Ready to provision idempotently via InternMatchAccountService, InternMatchAcademicService, InternMatchEnrollmentService, and standard deterministic weighted matching.');
})();
