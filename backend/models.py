from mongoengine import Document, StringField, DateTimeField, ReferenceField, ListField, BooleanField
from werkzeug.security import generate_password_hash
from datetime import datetime

class User(Document):
    email = StringField(required=True, unique=True)
    password = StringField(required=True)
    user_type = StringField(required=True, choices=['employer', 'employee'])
    company_name = StringField()
    created_at = DateTimeField(default=datetime.utcnow)
    
    meta = {'collection': 'users'}

    @classmethod
    @classmethod
    def init_dummy_users(cls):
        try:
            # Clear existing users
            cls.objects.delete()
            
            # Create dummy employers
            employers = [
                {
                    'email': 'employer1@test.com',
                    'password': 'employee123',  # Using same password for testing
                    'user_type': 'employer',
                    'company_name': 'Tech Corp'
                }
            ]
            
            # Create dummy employees
            employees = [
                {
                    'email': 'employee1@test.com',
                    'password': 'employee123',
                    'user_type': 'employee'
                }
            ]
            
            # Insert users
            for emp in employers:
                user = cls(
                    email=emp['email'],
                    password=emp['password'],
                    user_type=emp['user_type'],
                    company_name=emp['company_name']
                )
                user.save()
            
            for emp in employees:
                user = cls(
                    email=emp['email'],
                    password=emp['password'],
                    user_type=emp['user_type']
                )
                user.save()
            
            print("Test users created successfully!")
            
        except Exception as e:
            print(f"Error creating test users: {str(e)}")


class JobPosting(Document):
    title = StringField(required=True)
    company = StringField(required=True)
    description = StringField(required=True)
    requirements = ListField(StringField(), required=True)
    salary_range = StringField()
    location = StringField()
    remote = BooleanField(default=False)
    employer_id = ReferenceField('User', required=True)
    status = StringField(default='active', choices=['active', 'inactive'])
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'job_postings',
        'indexes': [
            'employer_id',
            'status',
            'created_at'
        ]
    }