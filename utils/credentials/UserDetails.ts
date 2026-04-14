type Role = 'admin' | 'member';

type User = {
  email: string;
  role: Role;
};

type Environment = 'qa' | 'uat';

type UsersType = {
  [env in Environment]: {
    [key: string]: User;
  };
};

export const users: UsersType = {
  qa: {
    // OrangeHRM demo: username is case-sensitive (must be "Admin")
    Admin1: { email: 'Admin', role: 'admin' },
    Admin2: { email: 'admin2@test.com', role: 'admin' },
    Member1: { email: 'Admin', role: 'member' }
  },
  uat: {
    Admin1: { email: 'Admin', role: 'admin' },
    Admin2: { email: 'admin2@test.com', role: 'admin' },
    Member1: { email: 'member1@test.com', role: 'member' }
  }
};