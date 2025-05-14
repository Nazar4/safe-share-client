import { TYPE_FOLDER } from '@/helpers/constants.js'

export const transformToUIDataFormat = (node, keyPrefix = '0') => {
  const result = {
    key: keyPrefix,
    data: {
      id: node.id,
      name: node.name,
      path: node.path,
      size: Number(node.size),
      type: node.type,
      createdAt: node.createdAt,
      owner: node.owner,
      encrypted: node.encrypted
    }
  }
  if (node.children && node.children.length > 0) {
    result.children = node.children.map((child, index) =>
      transformToUIDataFormat(child, `${keyPrefix ? `${keyPrefix}-` : ''}${index}`)
    )
  }

  return result
}

export const transformToUISelectFormat = (node, keyPrefix = '0') => {
  const result = {
    key: keyPrefix,
    label: node.name,
    path: node.path,
    icon: 'pi pi-folder'
  }
  if (node.children && node.children.length > 0) {
    result.children = node.children.map((child, index) =>
      transformToUISelectFormat(child, `${keyPrefix ? `${keyPrefix}-` : ''}${index}`)
    )
  }
  return result
}

export function buildResourceTree(resources, directories) {
  // .slice(1) removes the root slash
  const parsePath = (path) => path.trim().slice(1).split('/')

  // Add a folder or file to the correct position in the tree
  const addToTree = (node, pathSegments, entity, currentPath = '') => {
    if (pathSegments.length === 0) {
      // Prevent adding duplicate folders
      if (entity.type === TYPE_FOLDER) {
        return
      }
      node.children.push({
        id: entity.id || undefined,
        name: entity.name,
        path: entity.path,
        size: entity.size ? Number(entity.size) : 0,
        type: entity.type || TYPE_FOLDER,
        createdAt: entity.createdAt || null,
        owner: entity.creator ? `${entity.creator.firstName} ${entity.creator.lastName}` : '',
        encrypted: entity.encrypted,
        children: []
      })
      return
    }

    const [currentSegment, ...remainingSegments] = pathSegments

    let folder = node.children.find((child) => child.type === TYPE_FOLDER && child.name === currentSegment)

    if (!folder) {
      folder = {
        id: undefined,
        name: currentSegment,
        path: `${currentPath}/${currentSegment}`,
        type: TYPE_FOLDER,
        size: 0,
        createdAt: entity.createdAt || null,
        children: []
      }
      node.children.push(folder)
    }

    addToTree(folder, remainingSegments, entity, folder.path)
  }

  const root = {
    name: 'root',
    path: '/',
    type: TYPE_FOLDER,
    size: 0,
    createdAt: null,
    children: []
  }

  for (const dir of directories) {
    const pathSegments = dir.path.length !== 1 ? parsePath(dir.path) : []
    addToTree(root, pathSegments, { ...dir, type: TYPE_FOLDER })
  }

  for (const resource of resources) {
    const pathSegments = resource.path.length !== 1 ? parsePath(resource.path) : []
    addToTree(root, pathSegments, resource)
  }

  const calculateFolderProperties = (node) => {
    if (node.type === TYPE_FOLDER) {
      let totalSize = 0

      for (const child of node.children) {
        calculateFolderProperties(child)
        totalSize += Number(child.size)
      }

      node.size = Number(totalSize)
    }
  }

  calculateFolderProperties(root)

  return root
}

export function filterFiles(node) {
  if (node.children) {
    node.children = node.children.filter(isFile)
  }

  return node
}

function isFile(node) {
  if (node.type !== TYPE_FOLDER) {
    return false
  }

  if (node.children) {
    node.children = node.children.filter(isFile)
  }

  return true
}

export function getNodeByKey(nodeList, key = '') {
  for (const node of nodeList) {
    if (node.key === key) {
      return node
    }

    if (node.children) {
      const found = getNodeByKey(node.children, key)
      if (found) {
        return found
      }
    }
  }

  return undefined
}

export function getEntityType(entity) {
  return entity.type === TYPE_FOLDER ? 'folder' : 'file'
}
