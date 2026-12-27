import re
import math
from collections import Counter
from pypdf import PdfReader
from docx import Document

# Comprehensive dictionary of technical and soft skills for highly accurate matching
TECHNICAL_SKILLS = [
    'python', 'java', 'c++', 'c#', 'javascript', 'typescript', 'html', 'css', 'react', 'angular', 'vue',
    'node.js', 'express.js', 'django', 'flask', 'spring boot', 'sql', 'mysql', 'postgresql', 'mongodb',
    'redis', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'gitlab', 'linux',
    'machine learning', 'deep learning', 'nlp', 'computer vision', 'tensorflow', 'pytorch', 'scikit-learn',
    'pandas', 'numpy', 'data analysis', 'data science', 'big data', 'hadoop', 'spark', 'kafka', 'tableau',
    'power bi', 'excel', 'agile', 'scrum', 'jira', 'confluence', 'rest api', 'graphql', 'microservices',
    'ruby', 'php', 'swift', 'kotlin', 'dart', 'flutter', 'react native', 'golang', 'rust', 'c', 'bash',
    'firebase', 'supabase', 'tailwindcss', 'next.js', 'vite'
]

SOFT_SKILLS = [
    'communication', 'teamwork', 'leadership', 'problem solving', 'critical thinking', 'time management',
    'adaptability', 'collaboration', 'creativity', 'work ethic', 'interpersonal skills', 'attention to detail',
    'project management', 'conflict resolution', 'decision making', 'empathy', 'active listening'
]

def extract_text_from_pdf(file_stream):
    reader = PdfReader(file_stream)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text

def extract_text_from_docx(file_stream):
    doc = Document(file_stream)
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text

def extract_contact_info(text):
    # Extract email
    email_regex = r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+'
    emails = re.findall(email_regex, text)
    
    # Extract phone (basic global format)
    phone_regex = r'[\+\(]?[1-9][0-9 .\-\(\)]{8,}[0-9]'
    phones = re.findall(phone_regex, text)
    
    return {
        'emails': list(set(emails)),
        'phones': list(set([p.strip() for p in phones if len(re.sub(r'\D', '', p)) >= 10]))
    }

def extract_skills(text):
    text_lower = text.lower()
    found_tech_skills = set()
    found_soft_skills = set()
    
    for skill in TECHNICAL_SKILLS:
        # Match complete skill names, including C++ and C#, without also counting C.
        pattern = r'(?<!\w)' + re.escape(skill) + r'(?![\w+#])'
        if re.search(pattern, text_lower):
            found_tech_skills.add(skill)
            
    for skill in SOFT_SKILLS:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_soft_skills.add(skill)
            
    return {
        'technical': sorted(found_tech_skills),
        'soft': sorted(found_soft_skills)
    }

def extract_sections(text):
    text_lower = text.lower()
    sections = {
        'experience': bool(re.search(r'\b(experience|employment|work history|professional background)\b', text_lower)),
        'education': bool(re.search(r'\b(education|academic|qualifications|degree)\b', text_lower)),
        'projects': bool(re.search(r'\b(projects|portfolio|personal work)\b', text_lower)),
        'skills': bool(re.search(r'\b(skills|technologies|core competencies|tools)\b', text_lower))
    }
    return sections

def get_words(text):
    words = re.findall(r'\w+', text.lower())
    stop_words = {'the', 'and', 'a', 'to', 'of', 'in', 'i', 'is', 'that', 'it', 'on', 'you', 'this', 'for', 'but', 'with', 'are', 'have', 'be', 'at', 'or', 'as', 'was', 'so', 'if', 'out', 'not'}
    return [w for w in words if w not in stop_words]

def calculate_similarity(resume_text, job_desc):
    if not job_desc.strip():
        return 0.0
        
    resume_words = get_words(resume_text)
    job_words = get_words(job_desc)
    
    if not resume_words or not job_words:
        return 0.0
        
    resume_counts = Counter(resume_words)
    job_counts = Counter(job_words)
    
    all_words = set(resume_counts.keys()).union(set(job_counts.keys()))
    
    dot_product = 0.0
    for word in all_words:
        dot_product += (resume_counts.get(word, 0) * job_counts.get(word, 0))
        
    mag_resume = math.sqrt(sum(count**2 for count in resume_counts.values()))
    mag_job = math.sqrt(sum(count**2 for count in job_counts.values()))
    
    if mag_resume == 0 or mag_job == 0:
        return 0.0
        
    similarity = dot_product / (mag_resume * mag_job)
    return round(similarity * 100, 2)

def extract_missing_keywords(resume_text, job_desc):
    if not job_desc.strip():
        return []
        
    job_skills = extract_skills(job_desc)
    jd_skills = set(job_skills['technical'] + job_skills['soft'])
            
    resume_skills = extract_skills(resume_text)
    all_resume_skills = set(resume_skills['technical'] + resume_skills['soft'])
    
    missing = jd_skills - all_resume_skills
    return sorted(missing)

def analyze_resume(file_stream, filename, job_description=""):
    job_description = job_description.strip()
    # 1. Extract text
    if filename.lower().endswith('.pdf'):
        text = extract_text_from_pdf(file_stream)
    elif filename.lower().endswith('.docx'):
        text = extract_text_from_docx(file_stream)
    else:
        text = file_stream.read().decode('utf-8', errors='ignore')
        
    # 2. Extract entities
    contact_info = extract_contact_info(text)
    skills = extract_skills(text)
    sections = extract_sections(text)
    
    # 3. Match against JD
    similarity_score = calculate_similarity(text, job_description) if job_description else 0
    missing_keywords = extract_missing_keywords(text, job_description) if job_description else []
    
    # 4. Calculate ATS Score (out of 100)
    score = 0
    # Base score on sections (30 points)
    section_score = sum(sections.values()) * 7.5  # 4 sections = 30 points
    score += section_score
    
    # Skill points (30 points max)
    tech_score = min(len(skills['technical']) * 2, 20)
    soft_score = min(len(skills['soft']) * 2, 10)
    score += (tech_score + soft_score)
    
    # JD Match score (40 points max)
    if job_description:
        match_score = similarity_score * 0.4
        score += match_score
    else:
        # If no JD, give some points for having lots of skills and good length
        word_count = len(text.split())
        length_score = min(word_count / 50, 20) # up to 20 pts for ~1000 words
        score += length_score + 20 # bonus
        
    # 5. Generate Suggestions
    suggestions = []
    if not sections['experience']: suggestions.append("Add an 'Experience' or 'Work History' section.")
    if not sections['education']: suggestions.append("Add an 'Education' section.")
    if not sections['projects']: suggestions.append("Consider adding a 'Projects' section to showcase your work.")
    if not contact_info['emails']: suggestions.append("Include a valid email address.")
    if not contact_info['phones']: suggestions.append("Include a phone number.")
    
    if len(skills['technical']) < 3: suggestions.append("List more technical skills relevant to your field.")
    if missing_keywords: suggestions.append("If you have used a missing skill, describe a project where you applied it.")

    return {
        "filename": filename,
        "score": round(min(score, 100)),
        "similarity_score": similarity_score,
        "has_job_description": bool(job_description),
        "contact_info": contact_info,
        "skills": skills,
        "sections": sections,
        "missing_keywords": missing_keywords,
        "suggestions": suggestions,
        "word_count": len(text.split())
    }
