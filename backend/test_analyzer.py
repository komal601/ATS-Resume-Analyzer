"""Run with python -m unittest -v from the backend directory."""
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import app
from analyzer import extract_missing_keywords, extract_skills


SAMPLES = Path(__file__).resolve().parent.parent / 'sample_resumes'
JOB = "Data analyst with Python, SQL, Power BI and communication skills."


class ResumeTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        history = Path(folder.name) / 'history.json'
        history.write_text(json.dumps([]), encoding='utf-8')
        self.history = patch.object(app, 'HISTORY_FILE', str(history))
        self.history.start()
        self.addCleanup(self.history.stop)
        self.client = app.app.test_client()

    def scan(self, filename, description=JOB):
        with (SAMPLES / filename).open('rb') as handle:
            response = self.client.post('/api/analyze', data={
                'file': (handle, filename), 'job_description': description
            })
        self.assertEqual(response.status_code, 200)
        return response.get_json()

    def test_pdf(self):
        result = self.scan('jane_smith_resume.pdf')
        self.assertEqual(result['score'], 66)
        self.assertAlmostEqual(result['similarity_score'], 30.48)
        self.assertEqual(result['missing_keywords'], ['power bi'])

    def test_docx(self):
        result = self.scan('john_doe_resume.docx')
        self.assertEqual(result['score'], 58)
        self.assertEqual(result['missing_keywords'], ['communication', 'power bi'])

    def test_whitespace_is_no_job_description(self):
        result = self.scan('john_doe_resume.docx', '  ')
        self.assertFalse(result['has_job_description'])
        self.assertEqual(result['missing_keywords'], [])

    def test_skill_boundaries(self):
        self.assertEqual(extract_missing_keywords('Python', 'Data scientist'), [])
        self.assertEqual(extract_skills('C++, C# and JavaScript')['technical'],
                         ['c#', 'c++', 'javascript'])
        self.assertEqual(extract_missing_keywords('C++', 'C and SQL'), ['c', 'sql'])

    def test_history(self):
        result = self.scan('jane_smith_resume.pdf')
        self.assertEqual(self.client.get('/api/history').get_json(), [result])
        self.client.delete('/api/history/' + result['id'])
        self.assertEqual(self.client.get('/api/history').get_json(), [])

    def test_missing_file(self):
        self.assertEqual(self.client.post('/api/analyze').status_code, 400)
