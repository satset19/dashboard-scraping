export interface InitialState {
  isLogin?: boolean;
  name?: string;
  avatar?: string;
  userid?: string;
  role?: string;
  email?: string;
}

const initialState: InitialState = {
  isLogin: false,
  name: '',
  avatar: '',
  userid: '',
  role: '',
  email: '',
};

export default initialState;