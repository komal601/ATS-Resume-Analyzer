import os
from docx import Document
from reportlab.pdfgen import canvas

samples_dir = os.path.join(os.path.dirname(__file__), '..', 'sample_resumes')
if not os.path.exists(samples_dir):
    os.makedirs(samples_dir)

# Create DOCX
doc = Document()
doc.add_heading('John Doe - Software Engineer', 0)
doc.add_paragraph('Email: john.doe@example.com | Phone: 123-456-7890')
doc.add_heading('Experience', level=1)
doc.add_paragraph('Senior Backend Developer at Tech Corp (2020-Present)')
doc.add_paragraph('Built scalable microservices using Python, Flask, and PostgreSQL. Deployed on AWS with Docker and Kubernetes.')
doc.add_heading('Education', level=1)
doc.add_paragraph('B.S. in Computer Science - University of Technology')
doc.add_heading('Skills', level=1)
doc.add_paragraph('Python, JavaScript, React, SQL, AWS, Docker, Machine Learning, Agile, Teamwork')
doc.add_heading('Projects', level=1)
doc.add_paragraph('AI Resume Analyzer: A full-stack web app using React and Flask.')
doc.save(os.path.join(samples_dir, 'john_doe_resume.docx'))

# Create PDF
pdf_path = os.path.join(samples_dir, 'jane_smith_resume.pdf')
c = canvas.Canvas(pdf_path)
textobject = c.beginText()
textobject.setTextOrigin(50, 800)
textobject.setFont("Helvetica", 12)
lines = [
    "Jane Smith - Data Scientist",
    "Email: jane.smith@example.com | Phone: 987-654-3210",
    "",
    "Experience",
    "Data Scientist at DataWorks (2021-Present)",
    "Developed predictive models using Machine Learning, Deep Learning, TensorFlow, and PyTorch.",
    "Data Analysis with Pandas and Numpy. Dashboard creation with Tableau.",
    "",
    "Education",
    "M.S. in Data Science - State University",
    "",
    "Skills",
    "Python, SQL, R, Machine Learning, TensorFlow, Scikit-learn, Data Analysis, Communication, Leadership",
    "",
    "Projects",
    "Customer Churn Prediction Model: High accuracy model using Random Forest."
]
for line in lines:
    textobject.textLine(line)
c.drawText(textobject)
c.save()

print("Sample resumes created successfully.")
