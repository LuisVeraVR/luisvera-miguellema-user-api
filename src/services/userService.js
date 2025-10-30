const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/users.json');

/**
 * Clase para gestionar operaciones de usuarios con persistencia en JSON
 */
class UserService {
  constructor() {
    this.initializeDataFile();
  }

  /**
   * Inicializa el archivo JSON si no existe
   */
  async initializeDataFile() {
    try {
      const dir = path.dirname(DATA_FILE);
      
      // Crear directorio si no existe
      try {
        await fs.access(dir);
      } catch {
        await fs.mkdir(dir, { recursive: true });
      }

      // Crear archivo si no existe
      try {
        await fs.access(DATA_FILE);
      } catch {
        await fs.writeFile(DATA_FILE, JSON.stringify({ users: [] }, null, 2));
        console.log('✅ Archivo de datos inicializado');
      }
    } catch (error) {
      console.error('Error al inicializar archivo de datos:', error);
    }
  }

  /**
   * Lee los datos del archivo JSON
   * @returns {Promise<Object>} Objeto con array de usuarios
   */
  async readData() {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error al leer datos:', error);
      return { users: [] };
    }
  }

  /**
   * Escribe datos en el archivo JSON
   * @param {Object} data - Objeto con array de usuarios
   * @returns {Promise<void>}
   */
  async writeData(data) {
    try {
      await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error al escribir datos:', error);
      throw error;
    }
  }

  /**
   * Obtiene todos los usuarios
   * @returns {Promise<Array>} Array de usuarios
   */
  async getAllUsers() {
    const data = await this.readData();
    return data.users;
  }

  /**
   * Obtiene un usuario por ID
   * @param {string} id - ID del usuario
   * @returns {Promise<Object|null>} Usuario encontrado o null
   */
  async getUserById(id) {
    const data = await this.readData();
    return data.users.find(user => user.id === id) || null;
  }

  /**
   * Obtiene un usuario por email
   * @param {string} email - Email del usuario
   * @returns {Promise<Object|null>} Usuario encontrado o null
   */
  async getUserByEmail(email) {
    const data = await this.readData();
    return data.users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  }

  /**
   * Crea un nuevo usuario
   * @param {Object} user - Datos del usuario
   * @returns {Promise<Object>} Usuario creado
   */
  async createUser(user) {
    const data = await this.readData();
    data.users.push(user);
    await this.writeData(data);
    return user;
  }

  /**
   * Actualiza un usuario existente
   * @param {string} id - ID del usuario
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} Usuario actualizado o null
   */
  async updateUser(id, updateData) {
    const data = await this.readData();
    const index = data.users.findIndex(user => user.id === id);

    if (index === -1) {
      return null;
    }

    data.users[index] = {
      ...data.users[index],
      ...updateData
    };

    await this.writeData(data);
    return data.users[index];
  }

  /**
   * Elimina un usuario
   * @param {string} id - ID del usuario
   * @returns {Promise<boolean>} true si se eliminó, false si no se encontró
   */
  async deleteUser(id) {
    const data = await this.readData();
    const initialLength = data.users.length;
    data.users = data.users.filter(user => user.id !== id);

    if (data.users.length === initialLength) {
      return false;
    }

    await this.writeData(data);
    return true;
  }
}

module.exports = new UserService();
