# Extended Task Manager

## Student Information

- Full Name: Mustafa Asim Bal
- Student ID: 70209
- Course: Team Project - IT

## Live Application

https://vistula-team-project-70209.github.io/vistula-task-manager-extended/

## Technologies

- HTML, CSS and JavaScript
- Supabase and PostgreSQL
- REST API
- GitHub Pages

## Features

- Create, display, edit and delete tasks
- Mark tasks as completed or incomplete
- Create categories
- Assign and change task categories
- Filter tasks by category and completion status
- Persistent database storage

## Database Structure

The database contains two tables: categories and tasks.

The categories table contains id and name.

The tasks table contains id, title, description,
completed and category_id.

Both tables have automatically generated primary keys.

The category_id column is a foreign key referencing
categories.id.

This creates a one-to-many relationship. One category
can contain multiple tasks, but each task belongs
to one category.

## REST API Examples

- GET /categories?select=*
- POST /categories
- GET /tasks?select=*,categories(name)
- GET /tasks?category_id=eq.1
- GET /tasks?completed=eq.false
- POST /tasks
- PATCH /tasks?id=eq.1
- DELETE /tasks?id=eq.1

## Security

Row Level Security is enabled on both tables.
The application uses a public Supabase publishable key.
The database is intended for demonstration purposes only.

## Team Collaboration

Statistics page: Pending partner contribution.

Incoming Pull Request: Pending.

Outgoing Pull Request: Pending.
