# TaskFlow

A Kanban-style task manager. Sign up, get a starter board, and drag tasks from To Do to Done.

This repo is the React frontend. The API lives in [TaskFlow-Project](https://github.com/abhinavsavarni/TaskFlow-Project).

## Features

- Registration and login with JWTs
- Boards you can create and delete, with To Do, In Progress, Review and Done set up for new users
- Tasks with priority, due date, tags and assignee
- Drag and drop between boards
- Responsive layout

## Stack

React 19, Tailwind CSS, Lucide icons. The API uses Express, MongoDB and Mongoose.

## Run it locally

Start the [API](https://github.com/abhinavsavarni/TaskFlow-Project) first, then:

```bash
git clone https://github.com/abhinavsavarni/TaskFlow-Frontend.git
cd TaskFlow-Frontend
npm install
```

Point the app at your local API by creating `.env.local`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
npm start
```

The app opens at `http://localhost:3000`.

## License

[MIT](LICENSE)
